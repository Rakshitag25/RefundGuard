
const assessments = {
  missing_customer_evidence: {
    risk: "Elevated",
    recommendation: "Request additional evidence",
    rationale:
      "The customer's refund history warrants attention, but previous genuine claims are also present. No customer photograph is available to establish the reported damage.",
    actionTitle: "Request photographs of the damaged product",
    actionDetail:
      "Ask the customer to upload clear photographs of the damaged earcup. Compare the photographs with available fulfilment records before making a refund decision.",
    actionButton: "Request additional evidence",
    actionStatus: "Evidence requested",
    resolutionLabel: "Refund amount: Undetermined",
    costOwner: "No cost allocation yet",
    signals: [
      {
        type: "attention",
        title: "Frequent refund requests",
        detail: "8 requests across 15 orders."
      },
      {
        type: "positive",
        title: "Previous genuine claims",
        detail: "3 earlier claims were verified as genuine."
      },
      {
        type: "missing",
        title: "Customer evidence missing",
        detail: "No product photographs have been uploaded."
      }
    ]
  },

  wrong_item_confirmed: {
    risk: "Low",
    recommendation: "Approve full refund",
    rationale:
      "The customer's unboxing photo supports the wrong-item claim. The fulfilment packing record shows a different product was packed, so the available evidence supports the customer's claim.",
    actionTitle: "Issue a full refund of ₹849",
    actionDetail:
      "Approve the customer's full refund under the merchant's wrong-item policy. Record the fulfilment discrepancy for partner review.",
    actionButton: "Approve full refund · ₹849",
    actionStatus: "Resolved",
    resolutionLabel: "Full refund: ₹849",
    costOwner: "Merchant initially; partner recovery review",
    signals: [
      {
        type: "positive",
        title: "Customer evidence supports claim",
        detail: "Unboxing photo shows a different product."
      },
      {
        type: "attention",
        title: "Fulfilment mismatch",
        detail: "Packing record does not reconcile with the customer's item."
      }
    ]
  },

  delivery_unconfirmed: {
    risk: "Review",
    recommendation: "Request carrier confirmation",
    rationale:
      "A fulfilment handover photo exists, but it does not prove delivery to the customer. Carrier confirmation is needed before deciding whether a refund is due.",
    actionTitle: "Obtain delivery confirmation from the carrier",
    actionDetail:
      "Request proof of final delivery, recipient details and the carrier's delivery scan.",
    actionButton: "Request carrier confirmation",
    actionStatus: "Evidence requested",
    resolutionLabel: "Refund amount: Undetermined",
    costOwner: "No cost allocation yet",
    signals: [
      {
        type: "positive",
        title: "Fulfilment handover recorded",
        detail: "The parcel handover photo is available."
      },
      {
        type: "missing",
        title: "Final delivery not verified",
        detail: "Carrier confirmation is still pending."
      }
    ]
  },

  fulfilment_pack_failure: {
    risk: "Elevated",
    recommendation: "Approve full refund",
    rationale:
      "The customer's photograph supports the missing-item claim. The required packing photograph is absent and the packing checklist is incomplete.",
    actionTitle: "Issue a full refund of ₹1,299",
    actionDetail:
      "Resolve the genuine customer claim. Open a fulfilment-partner liability review because required packing evidence is missing. Recover the amount only if contractual responsibility is established.",
    actionButton: "Approve full refund · ₹1,299",
    actionStatus: "Resolved",
    resolutionLabel: "Full refund: ₹1,299",
    costOwner: "Fulfilment centre, subject to contract verification",
    signals: [
      {
        type: "positive",
        title: "Customer evidence supports claim",
        detail: "The incomplete package is visible."
      },
      {
        type: "attention",
        title: "Required fulfilment evidence missing",
        detail: "Packing photo and checklist are incomplete."
      }
    ]
  },

  repeated_unusable_evidence: {
    risk: "Elevated",
    recommendation: "Deny refund; offer goodwill coupon",
    rationale:
      "The customer has submitted repeated unusable photographs despite requests for clear evidence. Previous investigated claims also contained verified inconsistencies. The available evidence does not substantiate the current damage claim. Apply the merchant's evidence policy and record the decision for review.",
    actionTitle: "Issue no cash refund and offer a ₹750 coupon",
    actionDetail:
      "The requested ₹1,500 refund is not supported by usable evidence. After the required review and policy checks, deny the cash refund and offer a goodwill coupon worth 50% of the requested amount.",
    actionButton: "Record denial and issue ₹750 coupon",
    actionStatus: "Declined",
    resolutionLabel: "Cash refund: ₹0 · Coupon: ₹750",
    costOwner: "Merchant bears coupon cost",
    signals: [
      {
        type: "attention",
        title: "Repeated unusable uploads",
        detail: "Three uploads remained empty or unreadable after evidence requests."
      },
      {
        type: "attention",
        title: "Previous verified inconsistencies",
        detail: "Three previously investigated claims had verified evidence inconsistencies."
      },
      {
        type: "positive",
        title: "Dispatch record available",
        detail: "The fulfilment photo shows the product intact before dispatch."
      }
    ]
  },

  partial_refund: {
    risk: "Low",
    recommendation: "Approve partial refund",
    rationale:
      "The customer has provided clear evidence of damage. Fulfilment records also indicate transit damage. The documented damage supports a partial resolution under the merchant's assumed policy.",
    actionTitle: "Issue a partial refund of ₹1,500",
    actionDetail:
      "Refund 50% of the requested ₹3,000. Record the transit damage and initiate a fulfilment-partner review under the applicable agreement.",
    actionButton: "Approve partial refund · ₹1,500",
    actionStatus: "Resolved",
    resolutionLabel: "Partial refund: ₹1,500",
    costOwner: "Merchant initially; partner recovery review",
    signals: [
      {
        type: "positive",
        title: "Customer damage evidence available",
        detail: "The screen damage is visible in the uploaded photograph."
      },
      {
        type: "positive",
        title: "Transit damage recorded",
        detail: "Fulfilment records show package damage during transit."
      }
    ]
  },

  fulfilment_omission: {
    risk: "Elevated",
    recommendation: "Approve full refund",
    rationale:
      "The customer's photo shows the missing accessory, and the fulfilment packing photo confirms it was not included in the parcel.",
    actionTitle: "Issue a full refund of ₹799",
    actionDetail:
      "Approve the refund and initiate a fulfilment-partner liability review for the documented packing omission.",
    actionButton: "Approve full refund · ₹799",
    actionStatus: "Resolved",
    resolutionLabel: "Full refund: ₹799",
    costOwner: "Fulfilment centre, subject to contract verification",
    signals: [
      {
        type: "positive",
        title: "Customer claim corroborated",
        detail: "The charging cable is absent from the customer photo."
      },
      {
        type: "attention",
        title: "Packing omission confirmed",
        detail: "The fulfilment record shows that the accessory was not packed."
      }
    ]
  },

  verified_tampering_pattern: {
    risk: "Elevated",
    recommendation: "Deny refund after merchant review",
    rationale:
      "The current damage evidence conflicts with the dispatch image. Previous cases contain verified, objectively documented tampering indicators. The pattern warrants a merchant investigation before denial; image differences alone do not establish intent.",
    actionTitle: "Deny the ₹2,499 refund after authorised review",
    actionDetail:
      "Review the current photographs and prior verified investigation records. If the merchant confirms the claim falls outside the applicable refund policy, record a zero-refund decision with the supporting evidence.",
    actionButton: "Record merchant denial · ₹0",
    actionStatus: "Declined",
    resolutionLabel: "Cash refund: ₹0 · No coupon",
    costOwner: "No refund cost",
    signals: [
      {
        type: "attention",
        title: "Dispatch and customer evidence conflict",
        detail: "The dispatch image shows an intact product, while the customer image shows damage."
      },
      {
        type: "attention",
        title: "Previous verified investigation outcomes",
        detail: "Three previous cases contained objectively documented inconsistencies."
      },
      {
        type: "missing",
        title: "Merchant review required",
        detail: "A human reviewer must validate the evidence before denial."
      }
    ]
  }
};

export function assessCase(item) {
  return assessments[item.scenario] || {
    risk: "Review",
    recommendation: "Manual investigation required",
    rationale: "The available information is insufficient for a reliable recommendation.",
    actionTitle: "Escalate the case for manual review",
    actionDetail: "Review the customer claim and supporting evidence before deciding.",
    actionButton: "Escalate for review",
    actionStatus: "Manual investigation",
    resolutionLabel: "Refund amount: Undetermined",
    costOwner: "No cost allocation yet",
    signals: [
      {
        type: "missing",
        title: "Insufficient information",
        detail: "Additional investigation is required."
      }
    ]
  };
}
