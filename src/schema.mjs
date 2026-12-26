import { Type } from "@google/genai";

export const FIR_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    document_types_detected: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        "Types of police/legal documents found in the input, e.g., 'FIR I.I.F.-I', 'Reasons of Arrest Memo', 'Seizure Memo', 'Statement'.",
    },
    police_station: {
      type: Type.OBJECT,
      description: "Section 1: Police Station details.",
      properties: {
        police_station_name: { type: Type.STRING, description: "Name of the Police Station (P.S. / थाना)." },
        district: { type: Type.STRING, description: "District / Zone (ज़िला)." },
        state_or_ut: { type: Type.STRING, description: "State or Union Territory (e.g., Delhi, Uttar Pradesh)." },
        beat_number: { type: Type.STRING, description: "Beat number if mentioned." },
        contact_details: { type: Type.STRING, description: "Police station phone, email, or address if listed." },
      },
      required: ["police_station_name", "district", "state_or_ut", "beat_number", "contact_details"],
    },
    fir_registration_details: {
      type: Type.OBJECT,
      description: "Section 2: FIR Registration Details.",
      properties: {
        fir_number: { type: Type.STRING, description: "FIR Number (e.g., 0197, 190/26, 89/25)." },
        year: { type: Type.STRING, description: "Year of FIR registration." },
        fir_date_and_time: { type: Type.STRING, description: "Date and time of FIR registration." },
        gd_or_dd_entry_number: { type: Type.STRING, description: "General Diary (GD) / Daily Diary (DD) entry number." },
        gd_date_and_time: { type: Type.STRING, description: "Date and time of GD/DD entry." },
        type_of_information: { type: Type.STRING, description: "Type of information (e.g., Written, Oral, PCR Call, e-FIR)." },
        investigating_officer: { type: Type.STRING, description: "Name, rank, belt/PIS number of the Investigating Officer (IO)." },
        duty_officer_or_recorded_by: { type: Type.STRING, description: "Officer who recorded/submitted the FIR or DD entry." },
      },
      required: [
        "fir_number",
        "year",
        "fir_date_and_time",
        "gd_or_dd_entry_number",
        "gd_date_and_time",
        "type_of_information",
        "investigating_officer",
        "duty_officer_or_recorded_by",
      ],
    },
    complainant_information: {
      type: Type.OBJECT,
      description: "Section 3: Complainant / Informant Information.",
      properties: {
        name: { type: Type.STRING, description: "Full name (and rank/belt if police informant)." },
        parent_or_spouse_name: { type: Type.STRING, description: "Father's, Mother's, or Spouse's name if stated." },
        dob_or_age: { type: Type.STRING, description: "Date of birth or age." },
        nationality: { type: Type.STRING, description: "Nationality." },
        occupation: { type: Type.STRING, description: "Occupation." },
        address: { type: Type.STRING, description: "Full residential or official address." },
        phone_or_email: { type: Type.STRING, description: "Phone number or email address." },
        passport_or_id_details: { type: Type.STRING, description: "Passport number, issue date/place, or ID details if any." },
      },
      required: [
        "name",
        "parent_or_spouse_name",
        "dob_or_age",
        "nationality",
        "occupation",
        "address",
        "phone_or_email",
        "passport_or_id_details",
      ],
    },
    incident_details: {
      type: Type.OBJECT,
      description: "Section 4: Incident / Occurrence Details.",
      properties: {
        occurrence_date_from: { type: Type.STRING, description: "Start date of occurrence." },
        occurrence_date_to: { type: Type.STRING, description: "End date of occurrence." },
        occurrence_day: { type: Type.STRING, description: "Day of the week of occurrence." },
        occurrence_time_from: { type: Type.STRING, description: "Start time of occurrence." },
        occurrence_time_to: { type: Type.STRING, description: "End time of occurrence." },
        information_received_date_time: { type: Type.STRING, description: "Date and time information was received at PS." },
        reason_for_delay: { type: Type.STRING, description: "Reason for delay in reporting by complainant/informant." },
        place_of_occurrence: { type: Type.STRING, description: "Exact address/description of place of occurrence." },
        distance_and_direction_from_ps: { type: Type.STRING, description: "Distance and direction from the Police Station." },
        outside_ps_limit_details: { type: Type.STRING, description: "If outside PS limit, name of PS and District." },
      },
      required: [
        "occurrence_date_from",
        "occurrence_date_to",
        "occurrence_day",
        "occurrence_time_from",
        "occurrence_time_to",
        "information_received_date_time",
        "reason_for_delay",
        "place_of_occurrence",
        "distance_and_direction_from_ps",
        "outside_ps_limit_details",
      ],
    },
    alleged_offence: {
      type: Type.OBJECT,
      description: "Section 5: Alleged Offence, Narrative, Accused, Victim, and Property details.",
      properties: {
        offence_summary: {
          type: Type.STRING,
          description:
            "Clear, thorough English summary of the alleged offence and FIR narrative (translating Hindi/Hinglish portions accurately while keeping key names, dates, MLC/hospital/bank details).",
        },
        accused_details: {
          type: Type.ARRAY,
          description: "List of known, suspect, or unknown accused persons.",
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              parentage_or_relation: { type: Type.STRING },
              age: { type: Type.STRING },
              address: { type: Type.STRING },
              role_or_status: { type: Type.STRING, description: "e.g., Arrested, Wanted, Unknown, Accused" },
            },
            required: ["name", "parentage_or_relation", "age", "address", "role_or_status"],
          },
        },
        victim_or_deceased_details: {
          type: Type.STRING,
          description: "Details of victim(s) or deceased person(s), including MLC/injury/post-mortem info if present.",
        },
        properties_stolen_or_involved: {
          type: Type.STRING,
          description: "Particulars and estimated total value of properties stolen or involved.",
        },
        inquest_or_ud_case_no: {
          type: Type.STRING,
          description: "Inquest Report / U.D. Case No., if any.",
        },
      },
      required: [
        "offence_summary",
        "accused_details",
        "victim_or_deceased_details",
        "properties_stolen_or_involved",
        "inquest_or_ud_case_no",
      ],
    },
    applicable_legal_sections: {
      type: Type.OBJECT,
      description: "Section 6: Applicable Acts and Legal Sections.",
      properties: {
        raw_sections_text: {
          type: Type.STRING,
          description: "Exact Acts and Sections string as written in the document.",
        },
        sections_list: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              act: { type: Type.STRING, description: "Full Act name (e.g., BNS 2023, BNSS 2023, IPC, Arms Act)." },
              section: { type: Type.STRING, description: "Section number(s), e.g., 103(1), 3(5), 25, 318(4)." },
              brief_context: { type: Type.STRING, description: "Brief description of what the section covers in this case." },
            },
            required: ["act", "section", "brief_context"],
          },
        },
      },
      required: ["raw_sections_text", "sections_list"],
    },
    statements_and_other_records: {
      type: Type.OBJECT,
      description: "Section 7: Statements, Arrest Grounds, Seizures, Action Taken, and Other Record Information.",
      properties: {
        statements_summary: {
          type: Type.STRING,
          description: "Summary of complainant/informant/witness/accused statements or PCR call narrative.",
        },
        arrest_and_custody_details: {
          type: Type.STRING,
          description: "Details from Grounds/Reasons of Arrest memos, arrest date/time, court production details, or 'Not mentioned'.",
        },
        seized_exhibits_and_evidence: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "List of seized items, exhibits, forensic samples, bank accounts, or vehicles.",
        },
        action_taken: {
          type: Type.STRING,
          description: "Action taken (e.g., Registered case & took up investigation, Directed IO, Transferred).",
        },
        dispatch_and_other_records: {
          type: Type.STRING,
          description: "Special messenger/dispatch details, copy free of cost note, signatures, or any other record metadata.",
        },
      },
      required: [
        "statements_summary",
        "arrest_and_custody_details",
        "seized_exhibits_and_evidence",
        "action_taken",
        "dispatch_and_other_records",
      ],
    },
  },
  required: [
    "document_types_detected",
    "police_station",
    "fir_registration_details",
    "complainant_information",
    "incident_details",
    "alleged_offence",
    "applicable_legal_sections",
    "statements_and_other_records",
  ],
};

export function toMarkdown(record) {
  const d = record.extracted;
  const lines = [
    `# FIR Extraction Report: ${record.fileName}`,
    `- **Extracted At:** ${record.extractedAt}`,
    `- **Extraction Method:** ${record.method}`,
    `- **Document Types:** ${(d.document_types_detected || []).join(", ") || "N/A"}`,
    "",
    "## 1. Police Station",
    `- **Police Station Name:** ${d.police_station.police_station_name}`,
    `- **District:** ${d.police_station.district}`,
    `- **State / UT:** ${d.police_station.state_or_ut}`,
    `- **Beat Number:** ${d.police_station.beat_number}`,
    `- **Contact Details:** ${d.police_station.contact_details}`,
    "",
    "## 2. FIR Registration Details",
    `- **FIR Number:** ${d.fir_registration_details.fir_number}`,
    `- **Year:** ${d.fir_registration_details.year}`,
    `- **FIR Date & Time:** ${d.fir_registration_details.fir_date_and_time}`,
    `- **GD / DD Entry No.:** ${d.fir_registration_details.gd_or_dd_entry_number}`,
    `- **GD Date & Time:** ${d.fir_registration_details.gd_date_and_time}`,
    `- **Type of Information:** ${d.fir_registration_details.type_of_information}`,
    `- **Investigating Officer:** ${d.fir_registration_details.investigating_officer}`,
    `- **Duty Officer / Recorded By:** ${d.fir_registration_details.duty_officer_or_recorded_by}`,
    "",
    "## 3. Complainant Information",
    `- **Name:** ${d.complainant_information.name}`,
    `- **Parent / Spouse Name:** ${d.complainant_information.parent_or_spouse_name}`,
    `- **DOB / Age:** ${d.complainant_information.dob_or_age}`,
    `- **Nationality:** ${d.complainant_information.nationality}`,
    `- **Occupation:** ${d.complainant_information.occupation}`,
    `- **Address:** ${d.complainant_information.address}`,
    `- **Phone / Email:** ${d.complainant_information.phone_or_email}`,
    `- **Passport / ID Details:** ${d.complainant_information.passport_or_id_details}`,
    "",
    "## 4. Incident Details",
    `- **Occurrence Date From:** ${d.incident_details.occurrence_date_from}`,
    `- **Occurrence Date To:** ${d.incident_details.occurrence_date_to}`,
    `- **Occurrence Day:** ${d.incident_details.occurrence_day}`,
    `- **Occurrence Time From:** ${d.incident_details.occurrence_time_from}`,
    `- **Occurrence Time To:** ${d.incident_details.occurrence_time_to}`,
    `- **Information Received:** ${d.incident_details.information_received_date_time}`,
    `- **Reason for Delay:** ${d.incident_details.reason_for_delay}`,
    `- **Place of Occurrence:** ${d.incident_details.place_of_occurrence}`,
    `- **Distance & Direction from PS:** ${d.incident_details.distance_and_direction_from_ps}`,
    `- **Outside PS Limit Details:** ${d.incident_details.outside_ps_limit_details}`,
    "",
    "## 5. Alleged Offence",
    `### Summary`,
    d.alleged_offence.offence_summary,
    "",
    `### Accused Details`,
    ...(d.alleged_offence.accused_details.length
      ? d.alleged_offence.accused_details.map(
          (a, i) =>
            `${i + 1}. **${a.name}** (${a.role_or_status}) | Parentage: ${a.parentage_or_relation} | Age: ${a.age} | Address: ${a.address}`
        )
      : ["- None listed"]),
    "",
    `- **Victim / Deceased Details:** ${d.alleged_offence.victim_or_deceased_details}`,
    `- **Properties Stolen / Involved:** ${d.alleged_offence.properties_stolen_or_involved}`,
    `- **Inquest / UD Case No.:** ${d.alleged_offence.inquest_or_ud_case_no}`,
    "",
    "## 6. Applicable Legal Sections",
    `- **Raw Sections:** ${d.applicable_legal_sections.raw_sections_text}`,
    ...(d.applicable_legal_sections.sections_list.length
      ? d.applicable_legal_sections.sections_list.map(
          (s) => `- **${s.act} — Sec. ${s.section}:** ${s.brief_context}`
        )
      : ["- None parsed"]),
    "",
    "## 7. Statements and Other Record Information",
    `- **Statements Summary:** ${d.statements_and_other_records.statements_summary}`,
    `- **Arrest & Custody Details:** ${d.statements_and_other_records.arrest_and_custody_details}`,
    `- **Seized Exhibits / Evidence:** ${(d.statements_and_other_records.seized_exhibits_and_evidence || []).join("; ") || "None"}`,
    `- **Action Taken:** ${d.statements_and_other_records.action_taken}`,
    `- **Dispatch & Other Records:** ${d.statements_and_other_records.dispatch_and_other_records}`,
  ];
  return lines.join("\n");
}

export function toCsv(record) {
  const d = record.extracted;
  const rows = [
    ["Section", "Field", "Value"],
    ["1. Police Station", "Police Station Name", d.police_station.police_station_name],
    ["1. Police Station", "District", d.police_station.district],
    ["1. Police Station", "State / UT", d.police_station.state_or_ut],
    ["1. Police Station", "Beat Number", d.police_station.beat_number],
    ["1. Police Station", "Contact Details", d.police_station.contact_details],
    ["2. FIR Registration Details", "FIR Number", d.fir_registration_details.fir_number],
    ["2. FIR Registration Details", "Year", d.fir_registration_details.year],
    ["2. FIR Registration Details", "FIR Date & Time", d.fir_registration_details.fir_date_and_time],
    ["2. FIR Registration Details", "GD / DD Entry No.", d.fir_registration_details.gd_or_dd_entry_number],
    ["2. FIR Registration Details", "GD Date & Time", d.fir_registration_details.gd_date_and_time],
    ["2. FIR Registration Details", "Type of Information", d.fir_registration_details.type_of_information],
    ["2. FIR Registration Details", "Investigating Officer", d.fir_registration_details.investigating_officer],
    ["2. FIR Registration Details", "Duty Officer / Recorded By", d.fir_registration_details.duty_officer_or_recorded_by],
    ["3. Complainant Information", "Name", d.complainant_information.name],
    ["3. Complainant Information", "Parent / Spouse Name", d.complainant_information.parent_or_spouse_name],
    ["3. Complainant Information", "DOB / Age", d.complainant_information.dob_or_age],
    ["3. Complainant Information", "Nationality", d.complainant_information.nationality],
    ["3. Complainant Information", "Occupation", d.complainant_information.occupation],
    ["3. Complainant Information", "Address", d.complainant_information.address],
    ["3. Complainant Information", "Phone / Email", d.complainant_information.phone_or_email],
    ["3. Complainant Information", "Passport / ID Details", d.complainant_information.passport_or_id_details],
    ["4. Incident Details", "Occurrence Date From", d.incident_details.occurrence_date_from],
    ["4. Incident Details", "Occurrence Date To", d.incident_details.occurrence_date_to],
    ["4. Incident Details", "Occurrence Day", d.incident_details.occurrence_day],
    ["4. Incident Details", "Occurrence Time From", d.incident_details.occurrence_time_from],
    ["4. Incident Details", "Occurrence Time To", d.incident_details.occurrence_time_to],
    ["4. Incident Details", "Information Received", d.incident_details.information_received_date_time],
    ["4. Incident Details", "Reason for Delay", d.incident_details.reason_for_delay],
    ["4. Incident Details", "Place of Occurrence", d.incident_details.place_of_occurrence],
    ["4. Incident Details", "Distance & Direction from PS", d.incident_details.distance_and_direction_from_ps],
    ["4. Incident Details", "Outside PS Limit Details", d.incident_details.outside_ps_limit_details],
    ["5. Alleged Offence", "Offence Summary", d.alleged_offence.offence_summary],
    [
      "5. Alleged Offence",
      "Accused Details",
      d.alleged_offence.accused_details
        .map((a) => `${a.name} (${a.role_or_status}) - ${a.address}`)
        .join(" | "),
    ],
    ["5. Alleged Offence", "Victim / Deceased Details", d.alleged_offence.victim_or_deceased_details],
    ["5. Alleged Offence", "Properties Stolen / Involved", d.alleged_offence.properties_stolen_or_involved],
    ["5. Alleged Offence", "Inquest / UD Case No.", d.alleged_offence.inquest_or_ud_case_no],
    ["6. Applicable Legal Sections", "Raw Sections", d.applicable_legal_sections.raw_sections_text],
    [
      "6. Applicable Legal Sections",
      "Parsed Sections",
      d.applicable_legal_sections.sections_list
        .map((s) => `${s.act} Sec. ${s.section}: ${s.brief_context}`)
        .join(" | "),
    ],
    ["7. Statements & Other Records", "Statements Summary", d.statements_and_other_records.statements_summary],
    ["7. Statements & Other Records", "Arrest & Custody Details", d.statements_and_other_records.arrest_and_custody_details],
    [
      "7. Statements & Other Records",
      "Seized Exhibits / Evidence",
      (d.statements_and_other_records.seized_exhibits_and_evidence || []).join(" | "),
    ],
    ["7. Statements & Other Records", "Action Taken", d.statements_and_other_records.action_taken],
    ["7. Statements & Other Records", "Dispatch & Other Records", d.statements_and_other_records.dispatch_and_other_records],
  ];
  return rows
    .map((r) => r.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(","))
    .join("\n");
}
