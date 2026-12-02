export const roles = ["super_admin", "admin", "viewer"] as const;
export type Role = (typeof roles)[number];

export const roleLabel: Record<Role, string> = {
  super_admin: "Super admin",
  admin: "Admin",
  viewer: "Viewer",
};

export const permissionCatalog = [
  { key: "menu.dashboard", label: "Dashboard", group: "Menu" },
  { key: "menu.products", label: "Products", group: "Menu" },
  { key: "menu.questions", label: "Question bank", group: "Menu" },
  { key: "menu.questionnaires", label: "Questionnaires", group: "Menu" },
  { key: "menu.feedback", label: "Responses", group: "Menu" },
  { key: "reports.read", label: "Reports", group: "Menu" },
  { key: "users.read", label: "Users", group: "Menu" },
  { key: "users.write", label: "Manage users and roles", group: "Actions" },
  { key: "audit.read", label: "Audit log", group: "Menu" },
  { key: "products.write", label: "Edit products", group: "Actions" },
  { key: "questions.write", label: "Edit questions", group: "Actions" },
  { key: "questionnaires.write", label: "Edit questionnaires", group: "Actions" },
  { key: "submissions.review", label: "Review responses", group: "Actions" },
] as const;

export type Permission = (typeof permissionCatalog)[number]["key"];

const matrix = {
  "menu.dashboard": ["super_admin", "admin", "viewer"],
  "menu.products": ["super_admin", "admin", "viewer"],
  "menu.questions": ["super_admin", "admin", "viewer"],
  "menu.questionnaires": ["super_admin", "admin", "viewer"],
  "menu.feedback": ["super_admin", "admin", "viewer"],
  "reports.read": ["super_admin", "admin", "viewer"],
  "users.read": ["super_admin", "admin"],
  "users.write": ["super_admin"],
  "audit.read": ["super_admin", "admin"],
  "products.write": ["super_admin", "admin"],
  "questions.write": ["super_admin", "admin"],
  "questionnaires.write": ["super_admin", "admin"],
  "submissions.review": ["super_admin", "admin"],
} as const satisfies Record<Permission, readonly Role[]>;

export function defaultPermissions(role: Role): Permission[] {
  return (Object.keys(matrix) as Permission[]).filter((key) => (matrix[key] as readonly Role[]).includes(role));
}

export function isPermission(value: string): value is Permission {
  return permissionCatalog.some((item) => item.key === value);
}

export function isRole(value: string): value is Role {
  return (roles as readonly string[]).includes(value);
}

export function roleCode(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_")
    .replace(/[^a-z0-9_]/g, "")
    .slice(0, 32);
}

export function roleName(code: string, name?: string | null) {
  if (name?.trim()) return name.trim();
  return isRole(code) ? roleLabel[code] : code;
}
