import request from "supertest";
import { NameEndingType } from "@companieshouse/api-sdk-node/dist/services/limited-partnerships/types";

import {
  CONFIRM_PRINCIPAL_PLACE_OF_BUSINESS_ADDRESS_URL,
  CONFIRM_REGISTERED_OFFICE_ADDRESS_URL,
  ENTER_REGISTERED_OFFICE_ADDRESS_URL,
  POSTCODE_PRINCIPAL_PLACE_OF_BUSINESS_ADDRESS_URL
} from "../../../../../controller/addressLookUp/url/registration";

import { customerFeedbackUrlMap } from "../../../../../../middlewares/customer-feedback.middleware";

import { SERVICE_NAME_KEY_REGISTRATION } from "../../../../../../config/constants";

import { runConfirmRegisteredOfficeAddressTests } from "../../../shared/partnership/address/confirmRegisteredOfficeAddress";
import { appDevDependencies } from "../../../../../../config/dev-dependencies";
import { enTranslationText } from "../../../../../../test/utils/locales";
import app from "../../../app";
import LimitedPartnershipBuilder from "../../../../builder/LimitedPartnershipBuilder";
import { getUrl, setLocalesEnabled, toEscapedHtml } from "../../../../utils";
import AddressPageType from "../../../../../controller/addressLookUp/PageType";

it("should run confirm registered office address tests for registration journey", () => {
  expect(CONFIRM_REGISTERED_OFFICE_ADDRESS_URL).toContain("registration");
});

describe.each([
  [
    "registered office",
    CONFIRM_REGISTERED_OFFICE_ADDRESS_URL,
    AddressPageType.confirmRegisteredOfficeAddress,
    "registered_office_address",
    "registeredOfficeAddress"
  ],
  [
    "principal place of business",
    CONFIRM_PRINCIPAL_PLACE_OF_BUSINESS_ADDRESS_URL,
    AddressPageType.confirmPrincipalPlaceOfBusinessAddress,
    "principal_place_of_business_address",
    "principalPlaceOfBusiness"
  ]
])("POST Welsh name ending on confirm %s", (_description, url, pageType, addressKey, errorKey) => {
  const address = {
    postal_code: "CF10 1AA",
    premises: "4",
    address_line_1: "High Street",
    address_line_2: "",
    locality: "Cardiff",
    country: "Wales"
  };

  beforeEach(() => {
    setLocalesEnabled(false);
    appDevDependencies.cacheRepository.feedCache(null);
  });

  it("rejects a submitted English address without saving it", async () => {
    const limitedPartnership = new LimitedPartnershipBuilder()
      .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
      .withNameEnding(NameEndingType.PC)
      .withRegisteredOfficeAddress(address)
      .withPrincipalPlaceOfBusinessAddress(address)
      .build();
    appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

    const res = await request(app).post(getUrl(url)).send({
      pageType,
      address: JSON.stringify({ ...address, country: "England" })
    });

    expect(res.status).toBe(200);
    expect(res.text).toContain(toEscapedHtml(
      enTranslationText.errorMessages.address.postcodeLookup.postcodeInvalidForNameEnding[errorKey]
    ));
    expect(appDevDependencies.limitedPartnershipGateway.limitedPartnerships[0].data[addressKey].country).toBe("Wales");
  });

  it("saves a submitted Welsh address", async () => {
    const limitedPartnership = new LimitedPartnershipBuilder()
      .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
      .withNameEnding(NameEndingType.PC)
      .build();
    appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

    const res = await request(app).post(getUrl(url)).send({ pageType, address: JSON.stringify(address) });

    expect(res.status).toBe(302);
    expect(appDevDependencies.limitedPartnershipGateway.limitedPartnerships[0].data[addressKey].country).toBe("Wales");
  });
});

runConfirmRegisteredOfficeAddressTests({
  url: CONFIRM_REGISTERED_OFFICE_ADDRESS_URL,
  redirectUrl: POSTCODE_PRINCIPAL_PLACE_OF_BUSINESS_ADDRESS_URL,
  confirmRedirectUrl: CONFIRM_PRINCIPAL_PLACE_OF_BUSINESS_ADDRESS_URL,
  enterAddressUrl: ENTER_REGISTERED_OFFICE_ADDRESS_URL,
  translateExclude: [],
  serviceTitleTranslationKey: SERVICE_NAME_KEY_REGISTRATION,
  customerFeedbackUrl: customerFeedbackUrlMap.registration
});

describe("Welsh name ending on confirm registered office address", () => {
  const URL = getUrl(CONFIRM_REGISTERED_OFFICE_ADDRESS_URL);
  const address = {
    postal_code: "CF10 1AA",
    premises: "4",
    address_line_1: "High Street",
    address_line_2: "",
    locality: "Cardiff",
    country: "Wales"
  };

  beforeEach(() => {
    setLocalesEnabled(false);
    appDevDependencies.cacheRepository.feedCache(null);
  });

  it("should redirect to manual entry and show an error for a saved English address", async () => {
    const limitedPartnership = new LimitedPartnershipBuilder()
      .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
      .withNameEnding(NameEndingType.PC)
      .withPrincipalPlaceOfBusinessAddress(address)
      .build();
    appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

    const res = await request(app).get(URL);
    expect(res.status).toBe(302);
    expect(res.header.location).toBe(getUrl(ENTER_REGISTERED_OFFICE_ADDRESS_URL));

    const manualPage = await request(app).get(res.header.location);
    expect(manualPage.status).toBe(200);
    expect(manualPage.text).toContain(toEscapedHtml(
      enTranslationText.errorMessages.address.postcodeLookup.postcodeInvalidForNameEnding.registeredOfficeAddress
    ));
    expect(manualPage.text).toContain('href="#country"');
  });

  it("should allow a saved Welsh address", async () => {
    const builder = new LimitedPartnershipBuilder()
      .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
      .withNameEnding(NameEndingType.PC)
      .withRegisteredOfficeAddress(address);
    appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([builder.build()]);

    const res = await request(app).get(URL);
    expect(res.status).toBe(200);
  });

  it.each([
    ["Wales", "England", 200],
    ["England", "Wales", 302]
  ])("should validate the cached country %s instead of saved country %s", async (cachedCountry, savedCountry, status) => {
    const builder = new LimitedPartnershipBuilder()
      .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
      .withNameEnding(NameEndingType.PC)
      .withRegisteredOfficeAddress({ ...address, country: savedCountry });
    appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([builder.build()]);
    appDevDependencies.cacheRepository.feedCache({
      [appDevDependencies.transactionGateway.transactionId]: {
        registered_office_address: { ...address, country: cachedCountry }
      }
    });

    const res = await request(app).get(URL);
    expect(res.status).toBe(status);
    if (status === 302) {
      expect(res.header.location).toBe(getUrl(ENTER_REGISTERED_OFFICE_ADDRESS_URL));
    }
  });
});
