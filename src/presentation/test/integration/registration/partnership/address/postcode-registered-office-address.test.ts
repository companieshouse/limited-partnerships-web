import request from "supertest";

import {
  CHOOSE_REGISTERED_OFFICE_ADDRESS_URL,
  CONFIRM_REGISTERED_OFFICE_ADDRESS_URL,
  POSTCODE_REGISTERED_OFFICE_ADDRESS_URL
} from "../../../../../controller/addressLookUp/url/registration";

import { SERVICE_NAME_KEY_REGISTRATION } from "../../../../../../config/constants";

import { runPostcodeRegisteredOfficeAddressTests } from "../../../shared/partnership/address/postcodeRegisteredOfficeAddress";
import LimitedPartnershipBuilder from "../../../../builder/LimitedPartnershipBuilder";
import { NameEndingType } from "@companieshouse/api-sdk-node/dist/services/limited-partnerships/types";
import { appDevDependencies } from "../../../../../../config/dev-dependencies";
import app from "../../../app";
import AddressPageType from "../../../../../controller/addressLookUp/PageType";
import { getUrl, setLocalesEnabled, toEscapedHtml } from "../../../../utils";
import { enTranslationText, cyTranslationText } from "../../../../../../test/utils/locales";

it("should run postcode registered office address tests for registration journey", () => {
  expect(POSTCODE_REGISTERED_OFFICE_ADDRESS_URL).toContain("registration");
});

runPostcodeRegisteredOfficeAddressTests({
  url: POSTCODE_REGISTERED_OFFICE_ADDRESS_URL,
  redirectUrl: CHOOSE_REGISTERED_OFFICE_ADDRESS_URL,
  confirmRedirectUrl: CONFIRM_REGISTERED_OFFICE_ADDRESS_URL,
  translateExclude: [
    "scotland",
    "principalPlaceOfBusiness",
    "usualResidentialAddress",
    "principalOfficeAddress",
    "correspondenceAddress",
    "errorMessages"
  ],
  translateRegisteredOfficeAddressExclude: ["newRequirement"],
  serviceTitleTranslationKey: SERVICE_NAME_KEY_REGISTRATION
});

it.each([NameEndingType.PARTNERIAETH_CYFYNGEDIG, NameEndingType.PC, NameEndingType.P_DOT_C_DOT])(
  "should prevent address outside of wales when partnership has welsh name ending",
  async (nameEnding: NameEndingType) => {
    const limitedPartnership = new LimitedPartnershipBuilder()
      .withNameEnding(nameEnding)
      .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
      .build();
    appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

    const URL = getUrl(POSTCODE_REGISTERED_OFFICE_ADDRESS_URL);

    const res = await request(app).post(URL).send({
      pageType: AddressPageType.postcodeRegisteredOfficeAddress,
      postal_code: appDevDependencies.addressLookUpGateway.englandAddresses[0].postcode
    });

    expect(res.status).toBe(200);
    const messages = enTranslationText.errorMessages.address.postcodeLookup;
    expect(res.text).toContain(toEscapedHtml(messages.postcodeInvalidForNameEnding.registeredOfficeAddress));
    expect(appDevDependencies.cacheRepository.cache).toEqual(null);
  }
);

it.each([
  ["Welsh", "walesAddresses"],
  ["border", "borderAddresses"]
])("should allow a %s postcode with a Welsh name ending", async (_description, addressListKey) => {
  appDevDependencies.cacheRepository.feedCache(null);
  const limitedPartnership = new LimitedPartnershipBuilder()
    .withNameEnding(NameEndingType.PC)
    .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
    .build();
  appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

  const res = await request(app).post(getUrl(POSTCODE_REGISTERED_OFFICE_ADDRESS_URL)).send({
    pageType: AddressPageType.postcodeRegisteredOfficeAddress,
    postal_code: appDevDependencies.addressLookUpGateway[addressListKey][0].postcode
  });

  expect(res.status).toBe(302);
  expect(res.header.location).toBe(getUrl(CHOOSE_REGISTERED_OFFICE_ADDRESS_URL));
});

it("should use the Welsh translation for the name-ending error", async () => {
  setLocalesEnabled(true);
  appDevDependencies.cacheRepository.feedCache(null);
  const limitedPartnership = new LimitedPartnershipBuilder()
    .withNameEnding(NameEndingType.PC)
    .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
    .build();
  appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

  const res = await request(app)
    .post(`${getUrl(POSTCODE_REGISTERED_OFFICE_ADDRESS_URL)}?lang=cy`)
    .send({
      pageType: AddressPageType.postcodeRegisteredOfficeAddress,
      postal_code: appDevDependencies.addressLookUpGateway.englandAddresses[0].postcode
    });

  expect(res.status).toBe(200);
  const messages = cyTranslationText.errorMessages.address.postcodeLookup;
  expect(res.text).toContain(toEscapedHtml(messages.postcodeInvalidForNameEnding.registeredOfficeAddress));
});
