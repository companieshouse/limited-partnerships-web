import request from "supertest";
import { NameEndingType } from "@companieshouse/api-sdk-node/dist/services/limited-partnerships/types";

import {
  CHOOSE_REGISTERED_OFFICE_ADDRESS_URL,
  CONFIRM_REGISTERED_OFFICE_ADDRESS_URL,
  POSTCODE_REGISTERED_OFFICE_ADDRESS_URL
} from "../../../../../controller/addressLookUp/url/transition";

import { SERVICE_NAME_KEY_TRANSITION } from "../../../../../../config/constants";

import { runPostcodeRegisteredOfficeAddressTests } from "../../../shared/partnership/address/postcodeRegisteredOfficeAddress";
import { appDevDependencies } from "../../../../../../config/dev-dependencies";
import app from "../../../app";
import LimitedPartnershipBuilder from "../../../../builder/LimitedPartnershipBuilder";
import AddressPageType from "../../../../../controller/addressLookUp/PageType";
import { getUrl, setLocalesEnabled } from "../../../../utils";

it("should run postcode registered office address tests for transition journey", () => {
  expect(POSTCODE_REGISTERED_OFFICE_ADDRESS_URL).toContain("transition");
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
  translateRegisteredOfficeAddressExclude: ["provideNext"],
  serviceTitleTranslationKey: SERVICE_NAME_KEY_TRANSITION
});

it("should allow an English postcode in transition when the partnership has a Welsh name ending", async () => {
  setLocalesEnabled(false);
  appDevDependencies.cacheRepository.feedCache(null);
  const limitedPartnership = new LimitedPartnershipBuilder()
    .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
    .withNameEnding(NameEndingType.PC)
    .build();
  appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

  const res = await request(app).post(getUrl(POSTCODE_REGISTERED_OFFICE_ADDRESS_URL)).send({
    pageType: AddressPageType.postcodeRegisteredOfficeAddress,
    postal_code: appDevDependencies.addressLookUpGateway.englandAddresses[0].postcode
  });

  expect(res.status).toBe(302);
  expect(res.header.location).toBe(getUrl(CHOOSE_REGISTERED_OFFICE_ADDRESS_URL));
});
