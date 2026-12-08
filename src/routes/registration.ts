import { Router } from "express";

import { IDependencies } from "../config/IDependencies";

import {
  EMAIL_URL,
  WHERE_IS_THE_JURISDICTION_URL,
  NAME_URL,
  CONTINUE_SAVED_FILING_URL,
  PARTNERSHIP_TYPE_URL,
  LIMITED_PARTNERS_URL,
  GENERAL_PARTNERS_URL,
  GENERAL_PARTNER_CHOICE_URL,
  ADD_GENERAL_PARTNER_PERSON_URL,
  LIMITED_PARTNER_CHOICE_URL,
  ADD_LIMITED_PARTNER_PERSON_URL,
  ADD_LIMITED_PARTNER_PERSON_WITH_ID_URL,
  CHECK_YOUR_ANSWERS_URL,
  NAME_WITH_IDS_URL,
  TERM_URL,
  ADD_GENERAL_PARTNER_LEGAL_ENTITY_URL,
  ADD_GENERAL_PARTNER_PERSON_WITH_ID_URL,
  ADD_GENERAL_PARTNER_LEGAL_ENTITY_WITH_ID_URL,
  PARTNERSHIP_TYPE_WITH_IDS_URL,
  SIC_URL,
  REVIEW_GENERAL_PARTNERS_URL,
  REMOVE_GENERAL_PARTNER_URL,
  ADD_LIMITED_PARTNER_LEGAL_ENTITY_URL,
  ADD_LIMITED_PARTNER_LEGAL_ENTITY_WITH_ID_URL,
  REVIEW_LIMITED_PARTNERS_URL,
  REMOVE_LIMITED_PARTNER_URL,
  REGISTRATION_START_URL,
  TELL_US_ABOUT_PSC_URL,
  WILL_LIMITED_PARTNERSHIP_HAVE_PSC_URL,
  PERSON_WITH_SIGNIFICANT_CONTROL_CHOICE_URL,
  DOES_INDIVIDUAL_PERSON_REQUIRE_PROTECTION_URL,
  ADD_PERSON_WITH_SIGNIFICANT_CONTROL_RELEVANT_LEGAL_ENTITY_URL,
  ADD_PERSON_WITH_SIGNIFICANT_CONTROL_RELEVANT_LEGAL_ENTITY_WITH_IDS_URL,
  ADD_PERSON_WITH_SIGNIFICANT_CONTROL_OTHER_REGISTRABLE_PERSON_URL,
  ADD_PERSON_WITH_SIGNIFICANT_CONTROL_OTHER_REGISTRABLE_PERSON_WITH_IDS_URL,
  WHICH_TYPE_OF_NATURE_OF_CONTROL_RELEVANT_LEGAL_ENTITY_URL,
  WHICH_TYPE_OF_NATURE_OF_CONTROL_OTHER_REGISTRABLE_PERSON_URL,
  REMOVE_PERSON_WITH_SIGNIFICANT_CONTROL_URL,
  REVIEW_PERSONS_WITH_SIGNIFICANT_CONTROL_URL,
  ADD_PERSON_WITH_SIGNIFICANT_CONTROL_INDIVIDUAL_PERSON_URL,
  ADD_PERSON_WITH_SIGNIFICANT_CONTROL_INDIVIDUAL_PERSON_WITH_IDS_URL,
  WHICH_TYPE_OF_NATURE_OF_CONTROL_INDIVIDUAL_PERSON_URL,
  ADD_PERSON_WITH_SIGNIFICANT_CONTROL_PROTECTED_INDIVIDUAL_PERSON_CONFIRM_URL,
  ADD_NATURE_OF_CONTROL_INDIVIDUAL_URL,
  ADD_NATURE_OF_CONTROL_FIRM_URL,
  ADD_NATURE_OF_CONTROL_TRUST_URL,
  ARE_YOU_SURE_YOU_WANT_TO_DELETE_PSCS_URL
} from "../presentation/controller/registration/url";
import RegistrationPageType from "../presentation/controller/registration/PageType";
import registrationsRouting from "../presentation/controller/registration/Routing";

export const registrationEndpoints = (
  router: Router,
  dependencies: IDependencies
): void => {
  router.get(
    REGISTRATION_START_URL,
    (_req, res) => {
      res.redirect(CONTINUE_SAVED_FILING_URL);
    }
  );

  router.get(
    CONTINUE_SAVED_FILING_URL,
    dependencies.limitedPartnershipRegistrationController.getPageRouting()
  );
  router.post(
    CONTINUE_SAVED_FILING_URL,
    dependencies.limitedPartnershipRegistrationController.continueSavedFiling(RegistrationPageType, registrationsRouting)
  );

  // partnership
  router.get(
    PARTNERSHIP_TYPE_URL,
    dependencies.limitedPartnershipRegistrationController.getPageRouting()
  );
  router.post(
    PARTNERSHIP_TYPE_URL,
    dependencies.limitedPartnershipRegistrationController.redirectAndCacheSelection()
  );

  router.get(
    PARTNERSHIP_TYPE_WITH_IDS_URL,
    dependencies.limitedPartnershipRegistrationController.getPageRouting()
  );
  router.post(
    PARTNERSHIP_TYPE_WITH_IDS_URL,
    dependencies.limitedPartnershipRegistrationController.redirectPartnershipTypeWithIds()
  );

  router.get(
    NAME_URL,
    dependencies.limitedPartnershipRegistrationController.getPageRouting()
  );
  router.post(
    NAME_URL,
    dependencies.limitedPartnershipRegistrationController.createTransactionAndFirstSubmission()
  );

  router.get(
    NAME_WITH_IDS_URL,
    dependencies.limitedPartnershipRegistrationController.getPageRouting()
  );
  router.post(
    NAME_WITH_IDS_URL,
    dependencies.limitedPartnershipRegistrationController.sendPageData()
  );

  router.get(
    EMAIL_URL,
    dependencies.limitedPartnershipRegistrationController.getPageRouting()
  );
  router.post(
    EMAIL_URL,
    dependencies.limitedPartnershipRegistrationController.sendPageData()
  );

  router.get(
    WHERE_IS_THE_JURISDICTION_URL,
    dependencies.limitedPartnershipRegistrationController.getPageRouting()
  );
  router.post(
    WHERE_IS_THE_JURISDICTION_URL,
    dependencies.limitedPartnershipRegistrationController.sendPageData()
  );

  router.get(
    TERM_URL,
    dependencies.limitedPartnershipRegistrationController.getPageRoutingTermSic()
  );
  router.post(
    TERM_URL,
    dependencies.limitedPartnershipRegistrationController.sendPageData()
  );

  router.get(
    SIC_URL,
    dependencies.limitedPartnershipRegistrationController.getPageRoutingTermSic()
  );
  router.post(
    SIC_URL,
    (req, res, next) => {
      if (req.body.action_add) {
        return dependencies.limitedPartnershipRegistrationController.addSicCode()(req, res);
      } else if (req.body.action_remove) {
        return dependencies.limitedPartnershipRegistrationController.removeSicCode()(req, res);
      }
      return dependencies.limitedPartnershipRegistrationController.sendSicCodesPageData()(req, res, next);
    }
  );

  // general partner
  router.get(
    GENERAL_PARTNERS_URL,
    dependencies.generalPartnerRegistrationController.getGeneralPartner()
  );

  router.get(
    GENERAL_PARTNER_CHOICE_URL,
    dependencies.generalPartnerRegistrationController.getPageRouting()
  );
  router.post(
    GENERAL_PARTNER_CHOICE_URL,
    dependencies.generalPartnerRegistrationController.generalPartnerChoice()
  );

  router.get(
    ADD_GENERAL_PARTNER_PERSON_URL,
    dependencies.generalPartnerRegistrationController.getPageRouting()
  );
  router.post(
    ADD_GENERAL_PARTNER_PERSON_URL,
    dependencies.generalPartnerRegistrationController.createGeneralPartner()
  );

  router.get(
    ADD_GENERAL_PARTNER_PERSON_WITH_ID_URL,
    dependencies.generalPartnerRegistrationController.getPageRouting()
  );
  router.post(
    ADD_GENERAL_PARTNER_PERSON_WITH_ID_URL,
    dependencies.generalPartnerRegistrationController.sendPageData()
  );

  router.get(
    ADD_GENERAL_PARTNER_LEGAL_ENTITY_URL,
    dependencies.generalPartnerRegistrationController.getPageRouting()
  );
  router.post(
    ADD_GENERAL_PARTNER_LEGAL_ENTITY_URL,
    dependencies.generalPartnerRegistrationController.createGeneralPartner()
  );

  router.get(
    ADD_GENERAL_PARTNER_LEGAL_ENTITY_WITH_ID_URL,
    dependencies.generalPartnerRegistrationController.getPageRouting()
  );
  router.post(
    ADD_GENERAL_PARTNER_LEGAL_ENTITY_WITH_ID_URL,
    dependencies.generalPartnerRegistrationController.sendPageData()
  );

  router.get(
    REVIEW_GENERAL_PARTNERS_URL,
    dependencies.generalPartnerRegistrationController.getReviewPage()
  );
  router.post(
    REVIEW_GENERAL_PARTNERS_URL,
    dependencies.generalPartnerRegistrationController.postReviewPage()
  );

  router.get(
    REMOVE_GENERAL_PARTNER_URL,
    dependencies.generalPartnerRegistrationController.getPageRouting()
  );
  router.post(
    REMOVE_GENERAL_PARTNER_URL,
    dependencies.generalPartnerRegistrationController.postRemovePage()
  );

  // limited partner
  router.get(
    LIMITED_PARTNERS_URL,
    dependencies.limitedPartnerRegistrationController.getLimitedPartner()
  );

  router.get(
    LIMITED_PARTNER_CHOICE_URL,
    dependencies.limitedPartnerRegistrationController.getPageRouting()
  );
  router.post(
    LIMITED_PARTNER_CHOICE_URL,
    dependencies.limitedPartnerRegistrationController.limitedPartnerChoice()
  );

  router.get(
    ADD_LIMITED_PARTNER_PERSON_URL,
    dependencies.limitedPartnerRegistrationController.getPageRouting()
  );
  router.post(
    ADD_LIMITED_PARTNER_PERSON_URL,
    dependencies.limitedPartnerRegistrationController.createLimitedPartner()
  );

  router.get(
    ADD_LIMITED_PARTNER_PERSON_WITH_ID_URL,
    dependencies.limitedPartnerRegistrationController.getPageRouting()
  );
  router.post(
    ADD_LIMITED_PARTNER_PERSON_WITH_ID_URL,
    dependencies.limitedPartnerRegistrationController.sendPageData()
  );

  router.get(
    ADD_LIMITED_PARTNER_LEGAL_ENTITY_URL,
    dependencies.limitedPartnerRegistrationController.getPageRouting()
  );
  router.post(
    ADD_LIMITED_PARTNER_LEGAL_ENTITY_URL,
    dependencies.limitedPartnerRegistrationController.createLimitedPartner()
  );

  router.get(
    ADD_LIMITED_PARTNER_LEGAL_ENTITY_WITH_ID_URL,
    dependencies.limitedPartnerRegistrationController.getPageRouting()
  );
  router.post(
    ADD_LIMITED_PARTNER_LEGAL_ENTITY_WITH_ID_URL,
    dependencies.limitedPartnerRegistrationController.sendPageData()
  );

  router.get(
    REVIEW_LIMITED_PARTNERS_URL,
    dependencies.limitedPartnerRegistrationController.getReviewPage()
  );
  router.post(
    REVIEW_LIMITED_PARTNERS_URL,
    dependencies.limitedPartnerRegistrationController.postReviewPage()
  );

  router.get(
    REMOVE_LIMITED_PARTNER_URL,
    dependencies.limitedPartnerRegistrationController.getPageRouting()
  );
  router.post(
    REMOVE_LIMITED_PARTNER_URL,
    dependencies.limitedPartnerRegistrationController.postRemovePage()
  );

  // person with significant control
  router.get(
    TELL_US_ABOUT_PSC_URL,
    dependencies.personWithSignificantControlRegistrationController.getPageRouting()
  );

  router.get(
    WILL_LIMITED_PARTNERSHIP_HAVE_PSC_URL,
    dependencies.personWithSignificantControlRegistrationController.getPageRouting()
  );
  router.post(
    WILL_LIMITED_PARTNERSHIP_HAVE_PSC_URL,
    dependencies.personWithSignificantControlRegistrationController.sendHasPersonWithSignificantControl()
  );

  router.get(
    ARE_YOU_SURE_YOU_WANT_TO_DELETE_PSCS_URL,
    dependencies.personWithSignificantControlRegistrationController.getPageRouting()
  );

  router.get(
    PERSON_WITH_SIGNIFICANT_CONTROL_CHOICE_URL,
    dependencies.personWithSignificantControlRegistrationController.getPageRouting()
  );
  router.post(
    PERSON_WITH_SIGNIFICANT_CONTROL_CHOICE_URL,
    dependencies.personWithSignificantControlRegistrationController.personWithSignificantControlChoice()
  );

  router.get(
    ADD_PERSON_WITH_SIGNIFICANT_CONTROL_RELEVANT_LEGAL_ENTITY_URL,
    dependencies.personWithSignificantControlRegistrationController.getPageRouting()
  );
  router.post(
    ADD_PERSON_WITH_SIGNIFICANT_CONTROL_RELEVANT_LEGAL_ENTITY_URL,
    dependencies.personWithSignificantControlRegistrationController.createPersonWithSignificantControl()
  );

  router.get(
    ADD_PERSON_WITH_SIGNIFICANT_CONTROL_RELEVANT_LEGAL_ENTITY_WITH_IDS_URL,
    dependencies.personWithSignificantControlRegistrationController.getPageRouting()
  );
  router.post(
    ADD_PERSON_WITH_SIGNIFICANT_CONTROL_RELEVANT_LEGAL_ENTITY_WITH_IDS_URL,
    dependencies.personWithSignificantControlRegistrationController.sendPageData()
  );

  router.get(
    ADD_PERSON_WITH_SIGNIFICANT_CONTROL_OTHER_REGISTRABLE_PERSON_URL,
    dependencies.personWithSignificantControlRegistrationController.getPageRouting()
  );
  router.post(
    ADD_PERSON_WITH_SIGNIFICANT_CONTROL_OTHER_REGISTRABLE_PERSON_URL,
    dependencies.personWithSignificantControlRegistrationController.createPersonWithSignificantControl()
  );

  router.get(
    ADD_PERSON_WITH_SIGNIFICANT_CONTROL_OTHER_REGISTRABLE_PERSON_WITH_IDS_URL,
    dependencies.personWithSignificantControlRegistrationController.getPageRouting()
  );
  router.post(
    ADD_PERSON_WITH_SIGNIFICANT_CONTROL_OTHER_REGISTRABLE_PERSON_WITH_IDS_URL,
    dependencies.personWithSignificantControlRegistrationController.sendPageData()
  );

  router.get(
    DOES_INDIVIDUAL_PERSON_REQUIRE_PROTECTION_URL,
    dependencies.personWithSignificantControlRegistrationController.getPageRouting()
  );
  router.post(
    DOES_INDIVIDUAL_PERSON_REQUIRE_PROTECTION_URL,
    dependencies.personWithSignificantControlRegistrationController.securePscChoice()
  );

  router.get(
    ADD_PERSON_WITH_SIGNIFICANT_CONTROL_INDIVIDUAL_PERSON_URL,
    dependencies.personWithSignificantControlRegistrationController.getPageRouting()
  );
  router.post(
    ADD_PERSON_WITH_SIGNIFICANT_CONTROL_INDIVIDUAL_PERSON_URL,
    dependencies.personWithSignificantControlRegistrationController.createPersonWithSignificantControl()
  );

  router.get(
    ADD_PERSON_WITH_SIGNIFICANT_CONTROL_INDIVIDUAL_PERSON_WITH_IDS_URL,
    dependencies.personWithSignificantControlRegistrationController.getPageRouting()
  );
  router.post(
    ADD_PERSON_WITH_SIGNIFICANT_CONTROL_INDIVIDUAL_PERSON_WITH_IDS_URL,
    dependencies.personWithSignificantControlRegistrationController.sendPageData()
  );

  router.get(
    ADD_PERSON_WITH_SIGNIFICANT_CONTROL_PROTECTED_INDIVIDUAL_PERSON_CONFIRM_URL,
    dependencies.personWithSignificantControlRegistrationController.getPageRouting()
  );
  router.post(
    ADD_PERSON_WITH_SIGNIFICANT_CONTROL_PROTECTED_INDIVIDUAL_PERSON_CONFIRM_URL,
    dependencies.personWithSignificantControlRegistrationController.createPersonWithSignificantControl()
  );

  router.get(
    WHICH_TYPE_OF_NATURE_OF_CONTROL_RELEVANT_LEGAL_ENTITY_URL,
    dependencies.personWithSignificantControlRegistrationController.getPageRouting()
  );
  router.post(
    WHICH_TYPE_OF_NATURE_OF_CONTROL_RELEVANT_LEGAL_ENTITY_URL,
    dependencies.personWithSignificantControlRegistrationController.sendNatureOfControlTypes()
  );

  router.get(
    WHICH_TYPE_OF_NATURE_OF_CONTROL_OTHER_REGISTRABLE_PERSON_URL,
    dependencies.personWithSignificantControlRegistrationController.getPageRouting()
  );
  router.post(
    WHICH_TYPE_OF_NATURE_OF_CONTROL_OTHER_REGISTRABLE_PERSON_URL,
    dependencies.personWithSignificantControlRegistrationController.sendNatureOfControlTypes()
  );

  router.get(
    WHICH_TYPE_OF_NATURE_OF_CONTROL_INDIVIDUAL_PERSON_URL,
    dependencies.personWithSignificantControlRegistrationController.getPageRouting()
  );
  router.post(
    WHICH_TYPE_OF_NATURE_OF_CONTROL_INDIVIDUAL_PERSON_URL,
    dependencies.personWithSignificantControlRegistrationController.sendNatureOfControlTypes()
  );

  router.get(
    ADD_NATURE_OF_CONTROL_INDIVIDUAL_URL,
    dependencies.personWithSignificantControlRegistrationController.getPageRouting()
  );
  router.post(
    ADD_NATURE_OF_CONTROL_INDIVIDUAL_URL,
    dependencies.personWithSignificantControlRegistrationController.postNaturesOfControl()
  );

  router.get(
    ADD_NATURE_OF_CONTROL_FIRM_URL,
    dependencies.personWithSignificantControlRegistrationController.getPageRouting()
  );
  router.post(
    ADD_NATURE_OF_CONTROL_FIRM_URL,
    dependencies.personWithSignificantControlRegistrationController.postNaturesOfControl()
  );

  router.get(
    ADD_NATURE_OF_CONTROL_TRUST_URL,
    dependencies.personWithSignificantControlRegistrationController.getPageRouting()
  );
  router.post(
    ADD_NATURE_OF_CONTROL_TRUST_URL,
    dependencies.personWithSignificantControlRegistrationController.postNaturesOfControl()
  );

  router.get(
    REVIEW_PERSONS_WITH_SIGNIFICANT_CONTROL_URL,
    dependencies.personWithSignificantControlRegistrationController.getReviewPage()
  );
  router.post(
    REVIEW_PERSONS_WITH_SIGNIFICANT_CONTROL_URL,
    dependencies.personWithSignificantControlRegistrationController.postReviewPage()
  );

  router.get(
    REMOVE_PERSON_WITH_SIGNIFICANT_CONTROL_URL,
    dependencies.personWithSignificantControlRegistrationController.getPageRouting()
  );
  router.post(
    REMOVE_PERSON_WITH_SIGNIFICANT_CONTROL_URL,
    dependencies.personWithSignificantControlRegistrationController.postRemovePage()
  );

  // check your answers
  router.get(
    CHECK_YOUR_ANSWERS_URL,
    dependencies.limitedPartnershipRegistrationController.getPageRouting()
  );
  router.post(
    CHECK_YOUR_ANSWERS_URL,
    dependencies.limitedPartnershipRegistrationController.postCheckYourAnswers()
  );
};

export default registrationEndpoints;
