import request from "supertest";
import app from "../../app";

import { appDevDependencies } from "../../../../../config/dev-dependencies";
import { countOccurrences, getUrl, setLocalesEnabled, testTranslations } from "../../../utils";
import {
  PARTNERSHIP_NAME_URL,
  PARTNERSHIP_NAME_WITH_IDS_URL,
  WHEN_DID_THE_PARTNERSHIP_NAME_CHANGE_URL
} from "../../../../controller/postTransition/url";
import CompanyProfileBuilder from "../../../builder/CompanyProfileBuilder";
import {
  Jurisdiction,
  NameEndingType,
  PartnershipKind,
  PartnershipType
} from "@companieshouse/api-sdk-node/dist/services/limited-partnerships";
import LimitedPartnershipBuilder from "../../../builder/LimitedPartnershipBuilder";
import PostTransitionPageType from "../../../../controller/postTransition/pageType";
import { customerFeedbackUrlMap } from "../../../../../middlewares/customer-feedback.middleware";
import { YOUR_COMPANY_URL } from "../../../../../config/constants";
import { enTranslationText, cyTranslationText } from "../../../../../test/utils/locales";
import TransactionBuilder from "../../../builder/TransactionBuilder";
describe("Name Page", () => {
  const URL = getUrl(PARTNERSHIP_NAME_URL);
  const REDIRECT_URL = getUrl(WHEN_DID_THE_PARTNERSHIP_NAME_CHANGE_URL);
  const BACK_LINK = getUrl(YOUR_COMPANY_URL);
  let companyProfile: any;

  beforeEach(() => {
    setLocalesEnabled(false);
    companyProfile = new CompanyProfileBuilder().build();
    appDevDependencies.companyGateway.feedCompanyProfile(companyProfile.data);
    appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([]);
    appDevDependencies.transactionGateway.feedTransactions([]);
    appDevDependencies.limitedPartnershipGateway.feedErrors();
    appDevDependencies.limitedPartnershipGateway.setError(false);
  });

  describe("Get Name Page", () => {
    it.each([
      {
        lang: "en",
        partnershipType: PartnershipType.LP,
        expectedText: enTranslationText.partnership.namePage,
        exclude: ["privateFund", "scottish"]
      },
      {
        lang: "en",
        partnershipType: PartnershipType.PFLP,
        expectedText: enTranslationText.partnership.namePage.privateFund,
        exclude: ["scottish", "nameEnding"]
      },
      {
        lang: "en",
        partnershipType: PartnershipType.SLP,
        expectedText: enTranslationText.partnership.namePage.scottish,
        exclude: []
      },
      {
        lang: "en",
        partnershipType: PartnershipType.SPFLP,
        expectedText: enTranslationText.partnership.namePage.privateFund.scottish,
        exclude: []
      },
      {
        lang: "cy",
        partnershipType: PartnershipType.LP,
        expectedText: cyTranslationText.partnership.namePage,
        exclude: ["privateFund", "scottish"]
      },
      {
        lang: "cy",
        partnershipType: PartnershipType.PFLP,
        expectedText: cyTranslationText.partnership.namePage.privateFund,
        exclude: ["scottish", "nameEnding"]
      },
      {
        lang: "cy",
        partnershipType: PartnershipType.SLP,
        expectedText: cyTranslationText.partnership.namePage.scottish,
        exclude: []
      },
      {
        lang: "cy",
        partnershipType: PartnershipType.SPFLP,
        expectedText: cyTranslationText.partnership.namePage.privateFund.scottish,
        exclude: []
      }
    ])(
      "should load page with $lang text for $partnershipType partnership type",
      async ({ lang, partnershipType, expectedText, exclude }) => {
        setLocalesEnabled(true);

        const translationText = lang === "cy" ? cyTranslationText : enTranslationText;

        let jurisdiction;

        if (partnershipType === PartnershipType.LP || partnershipType === PartnershipType.PFLP) {
          jurisdiction = Jurisdiction.ENGLAND_AND_WALES;
        } else {
          jurisdiction = Jurisdiction.SCOTLAND;
        }

        const companyProfile = new CompanyProfileBuilder().withSubtype(partnershipType).withJurisdiction(jurisdiction).build();
        appDevDependencies.companyGateway.feedCompanyProfile(companyProfile.data);

        const res = await request(app).get(`${URL}?lang=${lang}`);

        expect(res.status).toBe(200);
        expect(countOccurrences(res.text, translationText.serviceName.updateLimitedPartnershipName)).toBe(2);
        expect(res.text).toContain(
          `${expectedText.title} - ${translationText.serviceName.updateLimitedPartnershipName} - GOV.UK`
        );
        testTranslations(res.text, expectedText, exclude);

        expect(res.text).toContain(`${companyProfile?.data?.companyName} (${companyProfile?.data?.companyNumber})`);
        expect(res.text).toContain(customerFeedbackUrlMap.updateLimitedPartnershipName);
        expect(res.text).toContain(BACK_LINK);
        expect(res.text).toContain('data-event-id="guidance-on-choosing-a-name"');

        expect(res.text).toContain(translationText.buttons.continue);
      }
    );

    it.each([
      [PartnershipType.LP, Jurisdiction.ENGLAND_AND_WALES],
      [PartnershipType.LP, Jurisdiction.NORTHERN_IRELAND],
      [PartnershipType.PFLP, Jurisdiction.ENGLAND_AND_WALES],
      [PartnershipType.PFLP, Jurisdiction.NORTHERN_IRELAND],
      [PartnershipType.SLP, Jurisdiction.SCOTLAND],
      [PartnershipType.SPFLP, Jurisdiction.SCOTLAND]
    ])(
      "should show the correct list of name endings with partnershipType %s and jurisdiction %s",
      async (partnershipType: PartnershipType, jurisdiction: Jurisdiction) => {
        const companyProfile = new CompanyProfileBuilder().withSubtype(partnershipType).withJurisdiction(jurisdiction).build();
        appDevDependencies.companyGateway.feedCompanyProfile(companyProfile.data);

        const res = await request(app).get(URL);

        expect(res.status).toBe(200);

        const isWelshNameEndingsExpected =
          (partnershipType === PartnershipType.LP || partnershipType === PartnershipType.PFLP) &&
          jurisdiction === Jurisdiction.ENGLAND_AND_WALES;

        ["Partneriaeth Cyfyngedig", "PC", "P.C."].forEach((text) => {
          if (isWelshNameEndingsExpected) {
            expect(res.text).toContain(`value="${text}"`);
          } else {
            expect(res.text).not.toContain(`value="${text}"`);
          }
        });

        ["Limited Partnership", "LP", "L.P."].forEach((text) => {
          expect(res.text).toContain(text);
        });
      }
    );

    it.each([
      ["api", true],
      ["company profile", false]
    ])(
      "should load the name page with data from the %s when saved data is %s",
      async (_sourceOfData: string, savedData: boolean) => {
        let URL;
        let expectedText;
        if (savedData) {
          const limitedPartnership = new LimitedPartnershipBuilder()
            .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
            .withPartnershipName("SOME NEW name")
            .withNameEnding(NameEndingType.LIMITED_PARTNERSHIP)
            .build();

          appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

          const transaction = new TransactionBuilder()
            .withKind(PartnershipKind.UPDATE_PARTNERSHIP_NAME)
            .withId(appDevDependencies.transactionGateway.submissionId)
            .build();

          appDevDependencies.transactionGateway.feedTransactions([transaction]);

          URL = getUrl(PARTNERSHIP_NAME_WITH_IDS_URL);
          expectedText = `${limitedPartnership?.data?.partnership_name?.toUpperCase()} ${limitedPartnership?.data?.name_ending?.toUpperCase()} (${limitedPartnership?.data?.partnership_number})`;
        } else {
          URL = getUrl(PARTNERSHIP_NAME_URL);
          expectedText = `${companyProfile?.data?.companyName} (${companyProfile?.data?.companyNumber})`;
        }

        const res = await request(app).get(URL);

        expect(res.status).toBe(200);
        expect(res.text).toContain(expectedText);
      }
    );
  });

  describe("Post Name Page", () => {
    it("should create a transaction and the first submission", async () => {
      const res = await request(app).post(URL).send({
        pageType: PostTransitionPageType.partnershipName,
        partnership_name: "Test Limited Partnership",
        name_ending: NameEndingType.LIMITED_PARTNERSHIP,
        partnership_type: PartnershipType.LP
      });

      expect(res.status).toBe(302);
      expect(res.text).toContain(`Redirecting to ${REDIRECT_URL}`);
      expect(appDevDependencies.limitedPartnershipGateway.limitedPartnerships.length).toEqual(1);
      expect(appDevDependencies.transactionGateway.transactions[0].description).toEqual(
        enTranslationText.serviceName.updateLimitedPartnershipName
      );
    });

    it("should not return validation errors when the partnership name + name ending is exactly 160 characters", async () => {
      const res = await request(app)
        .post(URL)
        .send({
          pageType: PostTransitionPageType.partnershipName,
          partnership_name: "a".repeat(158),
          name_ending: NameEndingType.LP
        });

      expect(res.status).toBe(200);
      expect(res.text).not.toContain(enTranslationText.errorMessages.limitedPartnership.name.nameRequired);
      expect(res.text).not.toContain(enTranslationText.errorMessages.limitedPartnership.name.nameEndingRequired);
      expect(res.text).toContain(`${companyProfile?.data?.companyName} (${companyProfile?.data?.companyNumber})`);
    });

    it.each([
      {
        scenario: "invalid characters",
        partnershipName: "Invalid_name",
        nameEnding: NameEndingType.LP,
        expectedErrorMessage: enTranslationText.errorMessages.limitedPartnership.name.nameInvalid
      },
      {
        scenario: "name and ending exceed 160 characters",
        partnershipName: "a".repeat(158),
        nameEnding: NameEndingType.LP,
        expectedErrorMessage: enTranslationText.errorMessages.limitedPartnership.name.nameLength
      },
      {
        scenario: "no name",
        partnershipName: "",
        nameEnding: NameEndingType.LP,
        expectedErrorMessage: enTranslationText.errorMessages.limitedPartnership.name.nameRequired
      },
      {
        scenario: "no ending",
        partnershipName: "Valid name",
        nameEnding: undefined,
        expectedErrorMessage: enTranslationText.errorMessages.limitedPartnership.name.nameEndingRequired
      }
    ])("should show an error for $scenario", async ({ partnershipName, nameEnding, expectedErrorMessage }) => {
      const res = await request(app).post(URL).send({
        pageType: PostTransitionPageType.partnershipName,
        partnership_name: partnershipName,
        name_ending: nameEnding
      });

      expect(res.status).toBe(200);
      expect(res.text).toContain(expectedErrorMessage);

      expect(res.text).toContain(`${companyProfile?.data?.companyName} (${companyProfile?.data?.companyNumber})`);
    });
  });
});
