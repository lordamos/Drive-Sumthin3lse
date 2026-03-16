export type ApplicationStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface Application {
  id: string;
  applicantName: string;
  status: ApplicationStatus;
  agreementText?: string;
  licenseImagePath?: string;
}

export type VerificationStatus = "PENDING" | "VERIFIED";

export interface Reference {
  id: string;
  applicationId: string;
  name: string;
  verificationStatus: VerificationStatus;
}

// In-memory mock database
export let applicationsTable: Application[] = [
  { id: "app_1", applicantName: "John Doe", status: "PENDING" },
  { id: "app_2", applicantName: "Jane Smith", status: "PENDING" },
];

export let referencesTable: Reference[] = [
  // app_1 has 3 verified references (Should be approvable)
  { id: "ref_1", applicationId: "app_1", name: "Alice Johnson", verificationStatus: "VERIFIED" },
  { id: "ref_2", applicationId: "app_1", name: "Bob Smith", verificationStatus: "VERIFIED" },
  { id: "ref_3", applicationId: "app_1", name: "Charlie Brown", verificationStatus: "VERIFIED" },
  
  // app_2 has only 2 verified references (Should fail approval)
  { id: "ref_4", applicationId: "app_2", name: "David Wilson", verificationStatus: "VERIFIED" },
  { id: "ref_5", applicationId: "app_2", name: "Eve Davis", verificationStatus: "VERIFIED" },
  { id: "ref_6", applicationId: "app_2", name: "Frank Miller", verificationStatus: "PENDING" },
];

export const AGREEMENT_TEMPLATE = `**VEHICLE RENTAL / RENT-TO-OWN AGREEMENT**

This Vehicle Rental / Rent-to-Own Agreement (“Agreement”) is entered into between **Owner** and **{{customer_name}}** on the date of signature below.

---

# 1. Vehicle Information

The Owner agrees to provide the Renter with possession of the following vehicle under the terms of this Agreement.

Vehicle Details
VIN: {{vehicle_vin}}
Make / Model: {{vehicle_make_model}}
Year: {{vehicle_year}}

The Vehicle remains the sole property of the Owner until all contractual obligations have been satisfied.

---

# 2. Payment Terms

The Renter agrees to make payments according to the schedule outlined below.

Sale Price (if applicable): \${{sale_price}}
Payment Amount: \${{payment_amount}}
Payment Frequency: {{payment_frequency}}
Start Date: {{start_date}}

Payments must be made on time according to the agreed schedule. Failure to make a payment when due may result in penalties or enforcement actions described in this Agreement.

---

# 3. Ownership Terms

If this Agreement is structured as a rent-to-own contract, ownership of the Vehicle will transfer to the Renter only after all required payments have been completed and the total agreed purchase amount has been satisfied.

Until that time, the Vehicle remains the legal property of the Owner.

---

# 4. Starter Interrupt Device

The Renter acknowledges that the Vehicle may be equipped with a **starter interrupt device**. This device may prevent the Vehicle from starting if the account becomes delinquent or if the Agreement is violated.

The device will not disable the Vehicle while it is in motion and only prevents the Vehicle from starting.

By signing this Agreement, the Renter authorizes the Owner to install, maintain, and operate this device for the duration of the Agreement.

---

# 5. Vehicle Recovery Fee

The Renter agrees that a **Vehicle Recovery Fee of Fifty Dollars ($50.00)** will be charged as part of this Agreement.

This fee helps cover administrative costs associated with asset protection, contract enforcement, and recovery procedures if payment obligations are not met.

This fee is non-refundable.

---

# 6. Tampering or Damage

The Renter agrees not to tamper with, remove, disable, damage, or interfere with any installed starter interrupt device or asset protection equipment.

If the Renter tampers with the device or intentionally damages the Vehicle in an attempt to bypass or disable such equipment, the Renter agrees to pay a **Tampering and Asset Protection Violation Fee of Five Hundred Dollars ($500.00)** in addition to any repair, replacement, recovery, inspection, or enforcement costs.

Such actions may also result in immediate termination of this Agreement and recovery of the Vehicle.

---

# 7. Responsibility for the Vehicle

The Renter assumes full responsibility for the Vehicle while it is in their possession.

The Renter is responsible for:

• traffic violations
• tolls
• parking tickets
• damages caused while operating the vehicle

The Owner is not responsible for these obligations.

---

# 8. Default

If the Renter fails to make payments as agreed or violates the terms of this Agreement, the Owner may take actions including:

• activation of the starter interrupt device
• recovery or repossession of the vehicle
• termination of this Agreement
• collection of unpaid balances or fees

---

# 9. No Arbitration / Court Jurisdiction

The Parties agree that this Agreement shall **not be subject to arbitration**.

Any dispute or claim arising out of or relating to this Agreement must be resolved in a court of competent jurisdiction located in the state and county where the Owner resides or conducts business.

The Renter agrees to submit to the jurisdiction of that court and waives objections related to venue or jurisdiction.

The prevailing party in any legal action shall be entitled to recover reasonable attorney’s fees, court costs, and related expenses.

---

# 10. Entire Agreement

This Agreement represents the entire understanding between the Parties and supersedes any prior discussions or agreements.

Any modifications to this Agreement must be made in writing and signed by both Parties.

---

# 11. Acceptance

By signing below, the Renter acknowledges that they have read, understood, and agreed to all terms of this Agreement.

---

Owner Signature: _______________________
Date: _______________________

Renter Signature: {{customer_name}}
Date: {{start_date}}`;
