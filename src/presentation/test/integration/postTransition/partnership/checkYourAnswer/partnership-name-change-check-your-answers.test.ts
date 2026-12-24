import request from "supertest";

import app from "../../../app";
import { appDevDependencies } from "../../../../../../config/dev-dependencies";
import { countOccurrences, getUrl, setLocalesEnabled, testTranslations } from "../../../../utils";

import { PARTNERSHIP_NAME_CHANGE_CHECK_YOUR_ANSWERS_URL } from "../../../../../controller/postTransition/url";
import CompanyProfileBuilder from "../../../../builder/CompanyProfileBuilder";
import PostTransitionPageType from "../../../../../controller/postTransition/pageType";
import LimitedPartnershipBuilder from "../../../../builder/LimitedPartnershipBuilder";
import { PARTNERSHIP_NAME_TEMPLATE, WHEN_DID_THE_PARTNERSHIP_NAME_CHANGE_TEMPLATE } from "../../../../../controller/postTransition/template";
import TransactionBuilder from "../../../../builder/TransactionBuilder";
import { PartnershipKind } from "@companieshouse/api-sdk-node/dist/services/limited-partnerships/types";
import { enTranslationText, cyTranslationText } from "../../../../../../test/utils/locales";
describe("Partnership name check your answers page", () => {
  const URL = getUrl(PARTNERSHIP_NAME_CHANGE_CHECK_YOUR_ANSWERS_URL);
  const PAYMENT_LINK_JOURNEY = "https://api-test-payments.chs.local:4001";

  let companyProfile: any;
  let limitedPartnership: any;

  beforeEach(() => {
    appDevDependencies.companyGateway.setError(false);
    appDevDependencies.cacheRepository.feedCache(null);

    companyProfile = new CompanyProfileBuilder().build();
    appDevDependencies.companyGateway.feedCompanyProfile(companyProfile.data);

    limitedPartnership = new LimitedPartnershipBuilder()
      .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
      .build();
    appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

    const transaction = new TransactionBuilder().withKind(PartnershipKind.UPDATE_PARTNERSHIP_NAME).build();
    appDevDependencies.transactionGateway.feedTransactions([transaction]);
  });

  describe("GET partnership name check your answers page", () => {
    it.each([
      ["en", enTranslationText],
      ["cy", cyTranslationText]
    ])("should load partnership name check your answers page with %s text", async (lang, translationText) => {
      setLocalesEnabled(true);
      const res = await request(app).get(URL + `?lang=${lang}`);

      expect(res.status).toBe(200);
      expect(res.text).toContain(`${translationText.checkYourAnswersPage.update.title}`);
      expect(res.text).toContain(translationText.print.buttonText);
      expect(res.text).toContain(translationText.print.buttonTextNoJs);
      if (lang === "en") {
        expect(res.text).not.toContain("WELSH -");
      } else {
        expect(res.text).toContain("WELSH -");
      }
      expect(countOccurrences(res.text, translationText.serviceName.updateLimitedPartnershipName)).toBe(2);

      //  change links should retain the lang query parameter
      expect(res.text).toContain(`${PARTNERSHIP_NAME_TEMPLATE}?lang=${lang}`);
      expect(res.text).toContain(`${WHEN_DID_THE_PARTNERSHIP_NAME_CHANGE_TEMPLATE}?lang=${lang}`);

      // should contain correct button text
      expect(res.text).toContain(translationText.checkYourAnswersPage.payment);

      const partnershipName = `${limitedPartnership.data.partnership_name.toUpperCase()} ${limitedPartnership.data.name_ending.toUpperCase()}`;
      expect(res.text).toContain(companyProfile.data.companyName);
      expect(res.text).toContain(partnershipName);
      expect(res.text).toContain(`${partnershipName} (${limitedPartnership.data.partnership_number})`);

      testTranslations(res.text, translationText.checkYourAnswersPage.update.name, []);
    });
  });

  describe("POST partnership name check your answers page", () => {
    it("should navigate to next page", async () => {
      const res = await request(app).post(URL).send({
        pageType: PostTransitionPageType.partnershipNameChangeCheckYourAnswers
      });

      expect(res.status).toBe(302);
      expect(res.text).toContain(`Redirecting to ${PAYMENT_LINK_JOURNEY}`);
    });
  });
});
