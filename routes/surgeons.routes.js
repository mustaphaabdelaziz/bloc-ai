const express = require("express");
const router = express.Router();
const surgeonController = require("../controllers/surgeon.controller");
const { ensureAuthenticated } = require("../middlewares/auth");
const { body } = require("express-validator");

// List all surgeons
router.get("/", ensureAuthenticated, surgeonController.listSurgeons);

// Create a surgeon
router.post(
  "/",
  ensureAuthenticated,
  surgeonController.createSurgeon
);

// Update surgeon
router.post(
  "/edit",
  ensureAuthenticated,
  [
    body("id").notEmpty().withMessage("Missing surgeon id"),
    body("code").trim().notEmpty().withMessage("Surgeon code is required"),
    body("firstName").trim().notEmpty().withMessage("First name is required"),
    body("lastName").trim().notEmpty().withMessage("Last name is required"),
    body("email")
      .trim()
      .notEmpty()
      .isEmail()
      .withMessage("Valid email is required"),
    body("dateOfBirth")
      .notEmpty()
      .withMessage("Date of birth is required")
      .isISO8601()
      .toDate()
      .withMessage("Date of birth must be a valid date"),
    body("nationalId").trim().notEmpty().withMessage("National ID is required"),
    body("medicalLicenseNumber")
      .trim()
      .notEmpty()
      .withMessage("Medical license number is required"),
    body("medicalLicenseExpiry")
      .notEmpty()
      .withMessage("Medical license expiry is required")
      .isISO8601()
      .toDate()
      .withMessage("Medical license expiry must be a valid date"),
    body("contractType")
      .notEmpty()
      .withMessage("Contract type is required")
      .isIn(["allocation", "percentage", "fixed", "hybrid"])
      .withMessage("Invalid contract type"),
    body("contractDetails.allocationRate")
      .optional({ checkFalsy: true })
      .isFloat({ min: 0 })
      .withMessage("Allocation rate must be a non-negative number"),
    body("contractDetails.percentageRate")
      .optional({ checkFalsy: true })
      .isFloat({ min: 0, max: 100 })
      .withMessage("Percentage rate must be between 0 and 100"),
    body("contractDetails.fixedSalary")
      .optional({ checkFalsy: true })
      .isFloat({ min: 0 })
      .withMessage("Fixed salary must be a non-negative number"),
    body("contractDetails.validFrom")
      .optional({ checkFalsy: true })
      .isISO8601()
      .toDate()
      .withMessage("Valid From must be a valid date"),
  ],
  surgeonController.updateSurgeon
);

// Delete surgeon
router.post("/delete", ensureAuthenticated, surgeonController.deleteSurgeon);

// (Additional view endpoints can be added as needed)

module.exports = router;
