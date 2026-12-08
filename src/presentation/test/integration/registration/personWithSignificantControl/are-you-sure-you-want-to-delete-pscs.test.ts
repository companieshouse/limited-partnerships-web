import request from "supertest";
import app from "../../app";
import { appDevDependencies } from "../../../../../config/dev-dependencies";
import { getUrl, setLocalesEnabled, testTranslations } from "../../../utils";

import {
  ARE_YOU_SURE_YOU_WANT_TO_DELETE_PSCS_URL,
  REVIEW_PERSONS_WITH_SIGNIFICANT_CONTROL_URL,
  WILL_LIMITED_PARTNERSHIP_HAVE_PSC_URL
} from "../../../../controller/registration/url";

import LimitedPartnershipBuilder from "../../../builder/LimitedPartnershipBuilder";
import { enTranslationText, cyTranslationText } from "../../../../../test/utils/locales";

describe("Are You Sure You Want To Delete PSCs Page", () => {
  const URL = getUrl(ARE_YOU_SURE_YOU_WANT_TO_DELETE_PSCS_URL);

  beforeEach(() => {
    setLocalesEnabled(true);

    const limitedPartnership = new LimitedPartnershipBuilder()
      .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
      .build();
    appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);
  });

  it.each([
    ["en", enTranslationText],
    ["cy", cyTranslationText]
  ])("should load the page with %s text", async (lang: string, translationText: any) => {
    const res = await request(app).get(URL + `?lang=${lang}`);

    expect(res.status).toBe(200);
    testTranslations(res.text, translationText.personWithSignificantControl.areYouSureYouWantToDeletePscsPage);
  });

  it.each(["en", "cy"])("should link the back link to the 'Will the partnership have any PSCs' page with %s", async (lang: string) => {
    const res = await request(app).get(URL + `?lang=${lang}`);

    expect(res.status).toBe(200);
    expect(res.text).toContain(`href="${getUrl(WILL_LIMITED_PARTNERSHIP_HAVE_PSC_URL)}?lang=${lang}"`);
  });

  it.each(["en", "cy"])("should link the continue button to the 'Review PSCs' page with %s", async (lang: string) => {
    const res = await request(app).get(URL + `?lang=${lang}`);

    expect(res.status).toBe(200);
    expect(res.text).toContain(`href="${getUrl(REVIEW_PERSONS_WITH_SIGNIFICANT_CONTROL_URL)}?lang=${lang}"`);
  });
});
