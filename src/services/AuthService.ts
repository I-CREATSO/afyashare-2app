// Mock Authentication Service using localStorage
// No backend - simulates authentication for demo purposes

export interface User {
  id: string;
  email: string;
  role: 'seeker' | 'donor' | 'pharmacy' | 'charity' | 'admin';
  isVerified: boolean;
  pharmacyName?: string;
  charityName?: string;
  createdAt: string;
}

// Dev mode bypass (set to true to skip auth for testing)
export const DEV_MODE = false;

interface StoredUser extends User {
  passwordHash: string;
}

const USERS_KEY = 'afyashare_users';
const SESSION_KEY = 'afyashare_session';

// Fixed Admin Account (Dev/Demo Only)
const ADMIN_USER: StoredUser = {
  id: 'admin-001',
  email: 'admin@afyashare.dz',
  passwordHash: btoa('admin123'),
  role: 'admin',
  isVerified: true,
  createdAt: new Date().toISOString(),
};

// Helper: Simple password "hashing" (base64 for demo only)
const hashPassword = (password: string): string => {
  return btoa(password); // NOT secure - demo only
};

// Get all users from storage
const getUsers = (): StoredUser[] => {
  const data = localStorage.getItem(USERS_KEY);
  return data ? JSON.parse(data) : [];
};

// Save users to storage
const saveUsers = (users: StoredUser[]): void => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

// Register new user (Donor only)
export const signup = (
  email: string,
  password: string,
  role: 'donor' = 'donor', // Force donor role
  pharmacyName?: string
): { success: boolean; error?: string; user?: User } => {
  // BLOCK: Pharmacy/Charity self-registration (Admin only)
  if (role !== 'donor') {
    return { success: false, error: 'التسجيل متاح للمتبرعين فقط. الصيدليات والجمعيات تُضاف عبر الإدارة.' };
  }

  const users = getUsers();

  // Check if user already exists
  if (users.find((u) => u.email === email) || email === ADMIN_USER.email) {
    return { success: false, error: 'البريد الإلكتروني مسجل مسبقاً' };
  }

  // Validate inputs
  if (!email || !password) {
    return { success: false, error: 'جميع الحقول مطلوبة' };
  }

  if (password.length < 6) {
    return { success: false, error: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' };
  }

  // Create new user (Donor only)
  const newUser: StoredUser = {
    id: crypto.randomUUID(),
    email,
    passwordHash: hashPassword(password),
    role: 'donor', // Force donor role
    isVerified: true, // Donors are auto-verified
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  saveUsers(users);

  // Create session
  const { passwordHash, ...userWithoutPassword } = newUser;
  setSession(userWithoutPassword);

  return { success: true, user: userWithoutPassword };
};

// Login user
export const login = (
  email: string,
  password: string
): { success: boolean; error?: string; user?: User } => {
  // Check Admin first
  if (email === ADMIN_USER.email && hashPassword(password) === ADMIN_USER.passwordHash) {
    const { passwordHash, ...adminUser } = ADMIN_USER;
    setSession(adminUser);
    return { success: true, user: adminUser };
  }

  const users = getUsers();
  const user = users.find((u) => u.email === email);

  if (!user) {
    return { success: false, error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' };
  }

  if (user.passwordHash !== hashPassword(password)) {
    return { success: false, error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' };
  }

  // Create session
  const { passwordHash, ...userWithoutPassword } = user;
  setSession(userWithoutPassword);

  return { success: true, user: userWithoutPassword };
};

// Logout user
export const logout = (): void => {
  localStorage.removeItem(SESSION_KEY);
};

// Get current session
export const getCurrentUser = (): User | null => {
  const data = localStorage.getItem(SESSION_KEY);
  return data ? JSON.parse(data) : null;
};

// Set session
const setSession = (user: User): void => {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
};

// Check if user is authenticated
export const isAuthenticated = (): boolean => {
  return getCurrentUser() !== null;
};
