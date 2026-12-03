export type DepartmentKey = "IT" | "Digital Banking" | "HR";

export type DepartmentRoute = {
  department: DepartmentKey;
  frequency: "Monthly" | "Quarterly";
  to: string[];
  cc: string[];
  sourceTemplate: string;
};

export const DEPARTMENT_EMAIL_ROUTING: DepartmentRoute[] = [
  {
    department: "IT",
    frequency: "Monthly",
    to: ["ankit.shrestha@nabilbank.com", "milan.dahal@nabilbank.com"],
    cc: ["sushil.bhattarai@nabilbank.com", "nabin.lohani@nabilbank.com"],
    sourceTemplate: "IT.csv",
  },
  {
    department: "Digital Banking",
    frequency: "Monthly",
    to: ["swikar.shrestha@nabilbank.com", "rubin.shrestha@nabilbank.com"],
    cc: ["rajiv.shrestha@nabilbank.com", "dinesh.chand@nabilbank.com", "nabin.lohani@nabilbank.com"],
    sourceTemplate: "Digi.csv",
  },
  {
    department: "HR",
    frequency: "Quarterly",
    to: ["prekshya.rawal@nabilbank.com"],
    cc: ["sushil.sapkota@nabilbank.com", "nabin.lohani@nabilbank.com"],
    sourceTemplate: "HR.csv",
  },
];

// The sender is intentionally not hard-coded from the source CSVs.
// It must come from the authenticated ORMD user's Microsoft 365 identity.
export function isValidOrmdSender(value: string) {
  return /^[^\s@]+@nabilbank\.com$/i.test(value.trim());
}
