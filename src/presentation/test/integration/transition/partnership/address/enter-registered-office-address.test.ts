import request from "supertest";
import { NameEndingType } from "@companieshouse/api-sdk-node/dist/services/limited-partnerships/types";

import {
  CONFIRM_REGISTERED_OFFICE_ADDRESS_URL,
  ENTER_REGISTERED_OFFICE_ADDRESS_URL
} from "../../../../../controller/addressLookUp/url/transition";

import { SERVICE_NAME_KEY_TRANSITION } from "../../../../../../config/constants";

import { runEnterRegisteredOfficeAddressTests } from "../../../shared/partnership/address/enterRegisteredOfficeAddress";
import { appDevDependencies } from "../../../../../../config/dev-dependencies";
import app from "../../../app";
import LimitedPartnershipBuilder from "../../../../builder/LimitedPartnershipBuilder";
import AddressPageType from "../../../../../controller/addressLookUp/PageType";
import { getUrl, setLocalesEnabled } from "../../../../utils";

it("should run enter registered office address tests for transition journey", () => {
  expect(ENTER_REGISTERED_OFFICE_ADDRESS_URL).toContain("transition");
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
  translateRegisteredOfficeAddressExclude: ["provideNext"],
  serviceTitleTranslationKey: SERVICE_NAME_KEY_TRANSITION
});

it("should allow an English address with a Welsh name ending in transition", async () => {
  setLocalesEnabled(false);
  appDevDependencies.cacheRepository.feedCache(null);
  const limitedPartnership = new LimitedPartnershipBuilder()
    .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
    .withNameEnding(NameEndingType.PC)
    .build();
  appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

  const res = await request(app).post(getUrl(ENTER_REGISTERED_OFFICE_ADDRESS_URL)).send({
    pageType: AddressPageType.enterRegisteredOfficeAddress,
    ...limitedPartnership.data?.registered_office_address
  });

  expect(res.status).toBe(302);
  expect(res.header.location).toBe(getUrl(CONFIRM_REGISTERED_OFFICE_ADDRESS_URL));
});
