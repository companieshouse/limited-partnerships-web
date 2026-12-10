import request from "supertest";
import { Jurisdiction, NameEndingType } from "@companieshouse/api-sdk-node/dist/services/limited-partnerships/types";

import {
  CONFIRM_REGISTERED_OFFICE_ADDRESS_URL,
  ENTER_REGISTERED_OFFICE_ADDRESS_URL
} from "../../../../../controller/addressLookUp/url/registration";

import { SERVICE_NAME_KEY_REGISTRATION } from "../../../../../../config";

import { runEnterRegisteredOfficeAddressTests } from "../../../shared/partnership/address/enterRegisteredOfficeAddress";
import { appDevDependencies } from "../../../../../../config/dev-dependencies";
import { enTranslationText, cyTranslationText } from "../../../../../../test/utils/locales";
import app from "../../../app";
import LimitedPartnershipBuilder from "../../../../builder/LimitedPartnershipBuilder";
import AddressPageType from "../../../../../controller/addressLookUp/PageType";
import { getUrl, setLocalesEnabled, toEscapedHtml } from "../../../../utils";

it("should run enter registered office address tests for registration journey", () => {
  expect(ENTER_REGISTERED_OFFICE_ADDRESS_URL).toContain("registration");
});

runEnterRegisteredOfficeAddressTests({
  url: ENTER_REGISTERED_OFFICE_ADDRESS_URL,
  redirectUrl: CONFIRM_REGISTERED_OFFICE_ADDRESS_URL,
  translateExclude: [
    "jurisdictionCountry",
    "usualResidentialAddress",
    "correspondenceAddress",
    "principalPlaceOfBusinessAddress",
    "principalOfficeAddress",
    "errorMessages"
  ],
  translateRegisteredOfficeAddressExclude: ["newRequirement"],
  serviceTitleTranslationKey: SERVICE_NAME_KEY_REGISTRATION
});

describe("Welsh name ending on manual registered office address", () => {
  const URL = getUrl(ENTER_REGISTERED_OFFICE_ADDRESS_URL);

  beforeEach(() => {
    setLocalesEnabled(false);
    appDevDependencies.cacheRepository.feedCache(null);
  });

  it.each([NameEndingType.PARTNERIAETH_CYFYNGEDIG, NameEndingType.PC, NameEndingType.P_DOT_C_DOT])(
    "should reject an English address for Welsh name ending %s",
    async (nameEnding) => {
      const limitedPartnership = new LimitedPartnershipBuilder()
        .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
        .withNameEnding(nameEnding)
        .build();
      appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

      const res = await request(app).post(URL).send({
        pageType: AddressPageType.enterRegisteredOfficeAddress,
        ...limitedPartnership.data?.registered_office_address
      });

      expect(res.status).toBe(200);
      expect(res.text).toContain(toEscapedHtml(
        enTranslationText.errorMessages.address.postcodeLookup.postcodeInvalidForNameEnding.registeredOfficeAddress
      ));
      expect(res.text).toContain('href="#country"');
      expect(appDevDependencies.cacheRepository.cache).toEqual(null);
    }
  );

  it.each([
    ["Welsh address with Welsh ending", NameEndingType.PC, "Wales"],
    ["English address with non-Welsh ending", NameEndingType.LIMITED_PARTNERSHIP, "England"]
  ])("should allow a %s", async (_description, nameEnding, country) => {
    const limitedPartnership = new LimitedPartnershipBuilder()
      .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
      .withNameEnding(nameEnding)
      .build();
    appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

    const res = await request(app).post(URL).send({
      pageType: AddressPageType.enterRegisteredOfficeAddress,
      ...limitedPartnership.data?.registered_office_address,
      country
    });

    expect(res.status).toBe(302);
    expect(res.header.location).toBe(getUrl(CONFIRM_REGISTERED_OFFICE_ADDRESS_URL));
  });

  it("should reject a non-Welsh country with a Welsh name ending", async () => {
    const limitedPartnership = new LimitedPartnershipBuilder()
      .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
      .withNameEnding(NameEndingType.PC)
      .build();
    appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

    const res = await request(app).post(URL).send({
      pageType: AddressPageType.enterRegisteredOfficeAddress,
      ...limitedPartnership.data?.registered_office_address,
      country: "France"
    });

    expect(res.status).toBe(200);
    expect(res.text).toContain(toEscapedHtml(
      enTranslationText.errorMessages.address.postcodeLookup.postcodeInvalidForNameEnding.registeredOfficeAddress
    ));
    expect(res.text).toContain('href="#country"');
    expect(res.text).not.toContain(enTranslationText.errorMessages.address.enterAddress.jurisdictionCountry);
    expect(appDevDependencies.cacheRepository.cache).toEqual(null);
  });

  it("should preserve the jurisdiction error when country and jurisdiction do not match", async () => {
    const limitedPartnership = new LimitedPartnershipBuilder()
      .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
      .withNameEnding(NameEndingType.PC)
      .build();
    appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

    const res = await request(app).post(URL).send({
      pageType: AddressPageType.enterRegisteredOfficeAddress,
      ...limitedPartnership.data?.registered_office_address,
      country: "Scotland"
    });

    expect(res.status).toBe(200);
    expect(res.text).toContain(enTranslationText.errorMessages.address.enterAddress.jurisdictionCountry);
    expect(res.text).toContain('href="#country"');
    expect(appDevDependencies.cacheRepository.cache).toEqual(null);
  });

  it("should reject a Scottish country with a Welsh name ending when jurisdiction matches", async () => {
    const limitedPartnership = new LimitedPartnershipBuilder()
      .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
      .withNameEnding(NameEndingType.PC)
      .withJurisdiction(Jurisdiction.SCOTLAND)
      .build();
    appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

    const res = await request(app).post(URL).send({
      pageType: AddressPageType.enterRegisteredOfficeAddress,
      ...limitedPartnership.data?.registered_office_address,
      country: "Scotland"
    });

    expect(res.status).toBe(200);
    expect(res.text).toContain(toEscapedHtml(
      enTranslationText.errorMessages.address.postcodeLookup.postcodeInvalidForNameEnding.registeredOfficeAddress
    ));
    expect(res.text).not.toContain(enTranslationText.errorMessages.address.enterAddress.jurisdictionCountry);
    expect(appDevDependencies.cacheRepository.cache).toEqual(null);
  });

  it("should preserve the missing country error for a Welsh name ending", async () => {
    const limitedPartnership = new LimitedPartnershipBuilder()
      .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
      .withNameEnding(NameEndingType.PC)
      .build();
    appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

    const res = await request(app).post(URL).send({
      pageType: AddressPageType.enterRegisteredOfficeAddress,
      ...limitedPartnership.data?.registered_office_address,
      country: ""
    });

    expect(res.status).toBe(200);
    expect(res.text).toContain(enTranslationText.errorMessages.address.enterAddress.countryMissing);
    expect(res.text).not.toContain(toEscapedHtml(
      enTranslationText.errorMessages.address.postcodeLookup.postcodeInvalidForNameEnding.registeredOfficeAddress
    ));
  });

  it("should show other address errors alongside the name-ending error", async () => {
    const limitedPartnership = new LimitedPartnershipBuilder()
      .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
      .withNameEnding(NameEndingType.PC)
      .build();
    appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

    const res = await request(app).post(URL).send({
      pageType: AddressPageType.enterRegisteredOfficeAddress,
      ...limitedPartnership.data?.registered_office_address,
      locality: ""
    });

    expect(res.status).toBe(200);
    expect(res.text).toContain(enTranslationText.errorMessages.address.enterAddress.localityMissing);
    expect(res.text).toContain(toEscapedHtml(
      enTranslationText.errorMessages.address.postcodeLookup.postcodeInvalidForNameEnding.registeredOfficeAddress
    ));
  });

  it("should show the Welsh translation for an English address", async () => {
    setLocalesEnabled(true);
    const limitedPartnership = new LimitedPartnershipBuilder()
      .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
      .withNameEnding(NameEndingType.PC)
      .build();
    appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

    const res = await request(app).post(`${URL}?lang=cy`).send({
      pageType: AddressPageType.enterRegisteredOfficeAddress,
      ...limitedPartnership.data?.registered_office_address
    });

    expect(res.status).toBe(200);
    expect(res.text).toContain(toEscapedHtml(
      cyTranslationText.errorMessages.address.postcodeLookup.postcodeInvalidForNameEnding.registeredOfficeAddress
    ));
  });
});
