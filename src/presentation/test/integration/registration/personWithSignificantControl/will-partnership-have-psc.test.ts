import request from "supertest";
import app from "../../app";
import { appDevDependencies } from "../../../../../config/dev-dependencies";
import { getUrl, setLocalesEnabled, testTranslations } from "../../../utils";

import {
  YOU_NEED_TO_REMOVE_PSCS_URL,
  CHECK_YOUR_ANSWERS_URL,
  PERSON_WITH_SIGNIFICANT_CONTROL_CHOICE_URL,
  REVIEW_PERSONS_WITH_SIGNIFICANT_CONTROL_URL,
  WILL_LIMITED_PARTNERSHIP_HAVE_PSC_URL
} from "../../../../controller/registration/url";

import LimitedPartnershipBuilder from "../../../builder/LimitedPartnershipBuilder";
import RegistrationPageType from "../../../../controller/registration/PageType";
import PersonWithSignificantControlBuilder from "../../../builder/PersonWithSignificantControlBuilder";
import { enTranslationText, cyTranslationText } from "../../../../../test/utils/locales";
describe("Will Limited Partnership Have PSC Page", () => {
  const URL = getUrl(WILL_LIMITED_PARTNERSHIP_HAVE_PSC_URL);

  beforeEach(() => {
    setLocalesEnabled(true);

    appDevDependencies.personWithSignificantControlGateway.feedPersonsWithSignificantControl([]);
    appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([]);
    appDevDependencies.limitedPartnerGateway.feedErrors();
  });

  describe("Get Will Limited Partnership Have PSC Page", () => {
    it.each(["en", "cy"])(
      "should load the will limited partnership have psc page with %s text",
      async (lang: string) => {
        const translationText = lang === "en" ? enTranslationText : cyTranslationText;

        const limitedPartnership = new LimitedPartnershipBuilder().build();
        appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

        const res = await request(app).get(URL + `?lang=${lang}`);

        expect(res.status).toBe(200);

        expect(res.text).toContain(
          `${translationText.personWithSignificantControl.willThePartnershipHaveAnyPscPage.title} - ${translationText.serviceRegistration} - GOV.UK`
        );
        expect(res.text).toContain(
          `${limitedPartnership?.data?.partnership_name?.toUpperCase()} ${limitedPartnership?.data?.name_ending?.toUpperCase()}`
        );
        testTranslations(res.text, translationText.personWithSignificantControl.willThePartnershipHaveAnyPscPage, [
          "errorMessage"
        ]);
        testTranslations(res.text, translationText.personWithSignificantControl.relevantLegalEntityAndOtherRegistrablePersonInformation);
      }
    );

    it.each([true, false, null])(
      "should preselect the has_person_with_significant_control value if it exists in the limited partnership data",
      async (hasPscSelection: boolean | null) => {
        if (hasPscSelection === null) {
          const limitedPartnership = new LimitedPartnershipBuilder()
            .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
            .build();
          appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

        } else {
          const limitedPartnership = new LimitedPartnershipBuilder()
            .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
            .withHasPersonWithSignificantControl(hasPscSelection)
            .build();
          appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);
        }

        const res = await request(app).get(URL);

        expect(res.status).toBe(200);
        if (hasPscSelection !== null) {
          expect(res.text).toContain(`value="${hasPscSelection}" checked`);
        } else {
          expect(res.text).not.toContain(`value="false" checked`);
          expect(res.text).not.toContain(`value="true" checked`);
        }
      }
    );
  });

  describe("Post Will Limited Partnership Have PSC Page", () => {
    it.each([
      ["Which type of person with significant control (PSC) do you need to add page", "true"],
      ["check your answers page", "false"]
    ])(
      "should save the answer and redirect to %s page when the limited partnership has PSC selection %s and no PSCs exist",
      async (redirectPage: string, hasPscSelection: string) => {
        const sendPageDataSpy = jest.spyOn(appDevDependencies.limitedPartnershipGateway, "sendPageData");

        const REDIRECT_URL =
          hasPscSelection === "true" ?
            getUrl(PERSON_WITH_SIGNIFICANT_CONTROL_CHOICE_URL)
            : getUrl(CHECK_YOUR_ANSWERS_URL);

        const res = await request(app).post(URL).send({
          pageType: RegistrationPageType.willLimitedPartnershipHavePsc,
          has_person_with_significant_control: hasPscSelection
        });

        expect(res.status).toBe(302);
        expect(res.text).toContain(`Redirecting to ${REDIRECT_URL}`);
        expect(sendPageDataSpy).toHaveBeenCalledTimes(1);

        sendPageDataSpy.mockRestore();
      }
    );

    it.each([
      ["summary page", "true", getUrl(REVIEW_PERSONS_WITH_SIGNIFICANT_CONTROL_URL), true],
      ["'You need to remove PSCs' page", "false", getUrl(YOU_NEED_TO_REMOVE_PSCS_URL), false]
    ])(
      "should redirect to the %s if 'Has PSC' selection is %s and the user has already added a PSC",
      async (_redirectPage: string, hasPscSelection: string, redirectUrl: string, shouldSave: boolean) => {
        const sendPageDataSpy = jest.spyOn(appDevDependencies.limitedPartnershipGateway, "sendPageData");

        const personWithSignificantControl = new PersonWithSignificantControlBuilder()
          .withId(appDevDependencies.personWithSignificantControlGateway.personWithSignificantControlId)
          .isRelevantLegalEntity()
          .build();

        appDevDependencies.personWithSignificantControlGateway.feedPersonsWithSignificantControl([personWithSignificantControl]);

        const res = await request(app).post(URL).send({
          pageType: RegistrationPageType.willLimitedPartnershipHavePsc,
          has_person_with_significant_control: hasPscSelection
        });

        expect(res.status).toBe(302);
        expect(res.text).toContain(`Redirecting to ${redirectUrl}`);
        expect(sendPageDataSpy).toHaveBeenCalledTimes(shouldSave ? 1 : 0);

        sendPageDataSpy.mockRestore();
      }
    );

    it("should preserve the lang query parameter when redirecting to the 'You need to remove PSCs' page", async () => {
      const personWithSignificantControl = new PersonWithSignificantControlBuilder()
        .withId(appDevDependencies.personWithSignificantControlGateway.personWithSignificantControlId)
        .isRelevantLegalEntity()
        .build();

      appDevDependencies.personWithSignificantControlGateway.feedPersonsWithSignificantControl([personWithSignificantControl]);

      const res = await request(app).post(URL + "?lang=cy").send({
        pageType: RegistrationPageType.willLimitedPartnershipHavePsc,
        has_person_with_significant_control: "false"
      });

      expect(res.status).toBe(302);
      expect(res.text).toContain(`Redirecting to ${getUrl(YOU_NEED_TO_REMOVE_PSCS_URL)}?lang=cy`);
    });

    it("should show the error page without saving if checking for existing PSCs fails when 'Has PSC' selection is false", async () => {
      const sendPageDataSpy = jest.spyOn(appDevDependencies.limitedPartnershipGateway, "sendPageData");
      const getPscsSpy = jest
        .spyOn(appDevDependencies.personWithSignificantControlGateway, "getPersonsWithSignificantControl")
        .mockRejectedValueOnce(new Error("API error"));

      const res = await request(app).post(URL).send({
        pageType: RegistrationPageType.willLimitedPartnershipHavePsc,
        has_person_with_significant_control: "false"
      });

      expect(res.status).toBe(500);
      expect(sendPageDataSpy).not.toHaveBeenCalled();

      sendPageDataSpy.mockRestore();
      getPscsSpy.mockRestore();
    });

    it("should show an error when no selection is made", async () => {
      const limitedPartnership = new LimitedPartnershipBuilder()
        .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
        .build();

      appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

      const res = await request(app).post(URL).send({
        pageType: RegistrationPageType.willLimitedPartnershipHavePsc
      });

      expect(res.status).toBe(200);
      expect(res.text).toContain(
        `${enTranslationText.personWithSignificantControl.willThePartnershipHaveAnyPscPage.title} - ${enTranslationText.serviceRegistration} - GOV.UK`
      );
      expect(res.text).toContain(
        `${limitedPartnership?.data?.partnership_name?.toUpperCase()} ${limitedPartnership?.data?.name_ending?.toUpperCase()}`
      );
      expect(res.text).toContain(
        enTranslationText.personWithSignificantControl.willThePartnershipHaveAnyPscPage.errorMessage
      );
    });

    it("should show an error when api validation error occurs", async () => {
      const limitedPartnership = new LimitedPartnershipBuilder()
        .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
        .build();

      appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);
      const apiErrors = {
        errors: { has_person_with_significant_control: "has person with significant control cant be null" }
      };
      appDevDependencies.limitedPartnershipGateway.feedErrors(apiErrors);

      const res = await request(app).post(URL).send({
        pageType: RegistrationPageType.willLimitedPartnershipHavePsc,
        has_person_with_significant_control: "true"
      });

      expect(res.status).toBe(200);
      expect(res.text).toContain(
        `${enTranslationText.personWithSignificantControl.willThePartnershipHaveAnyPscPage.title} - ${enTranslationText.serviceRegistration} - GOV.UK`
      );
      expect(res.text).toContain(
        `${limitedPartnership?.data?.partnership_name?.toUpperCase()} ${limitedPartnership?.data?.name_ending?.toUpperCase()}`
      );
      expect(res.text).toContain(apiErrors.errors.has_person_with_significant_control);
    });
  });
});
