export const SRI_LANKA_DISTRICTS = [
  'Ampara','Anuradhapura','Badulla','Batticaloa','Colombo','Galle','Gampaha',
  'Hambantota','Jaffna','Kalutara','Kandy','Kegalle','Kilinochchi',
  'Kurunegala','Mannar','Matale','Matara','Monaragala','Mullaitivu',
  'Nuwara Eliya','Polonnaruwa','Puttalam','Ratnapura','Trincomalee','Vavuniya',
] as const;
export function normalizeSriLankaDistrict(raw: string): string | undefined {
  const cleaned = raw.trim().toLowerCase();
  return SRI_LANKA_DISTRICTS.find(district => district.toLowerCase() === cleaned);
}
