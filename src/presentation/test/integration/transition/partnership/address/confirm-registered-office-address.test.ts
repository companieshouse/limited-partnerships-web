import request from "supertest";
import { NameEndingType } from "@companieshouse/api-sdk-node/dist/services/limited-partnerships/types";

import {
  CONFIRM_REGISTERED_OFFICE_ADDRESS_URL,
  ENTER_REGISTERED_OFFICE_ADDRESS_URL
} from "../../../../../controller/addressLookUp/url/transition";
import { GENERAL_PARTNERS_URL } from "../../../../../controller/transition/url";

import { SERVICE_NAME_KEY_TRANSITION } from "../../../../../../config";

import { customerFeedbackUrlMap } from "../../../../../../middlewares/customer-feedback.middleware";

import { runConfirmRegisteredOfficeAddressTests } from "../../../shared/partnership/address/confirmRegisteredOfficeAddress";
import { appDevDependencies } from "../../../../../../config/dev-dependencies";
import app from "../../../app";
import LimitedPartnershipBuilder from "../../../../builder/LimitedPartnershipBuilder";
import { getUrl, setLocalesEnabled } from "../../../../utils";

it("should run confirm registered office address tests for transition journey", () => {
  expect(CONFIRM_REGISTERED_OFFICE_ADDRESS_URL).toContain("transition");
});

runConfirmRegisteredOfficeAddressTests({
  url: CONFIRM_REGISTERED_OFFICE_ADDRESS_URL,
  redirectUrl: GENERAL_PARTNERS_URL,
  enterAddressUrl: ENTER_REGISTERED_OFFICE_ADDRESS_URL,
  translateExclude: [],
  serviceTitleTranslationKey: SERVICE_NAME_KEY_TRANSITION,
  customerFeedbackUrl: customerFeedbackUrlMap.transition
});

it("should allow a saved English address with a Welsh name ending in transition", async () => {
  setLocalesEnabled(false);
  appDevDependencies.cacheRepository.feedCache(null);
  const limitedPartnership = new LimitedPartnershipBuilder()
    .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
    .withNameEnding(NameEndingType.PC)
    .build();
  appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

  const res = await request(app).get(getUrl(CONFIRM_REGISTERED_OFFICE_ADDRESS_URL));
  expect(res.status).toBe(200);
});
