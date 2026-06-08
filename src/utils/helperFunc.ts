export function validatePassword(password: string): string {
  if (!password) {
    return "Password is required";
  }

  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }

  if (!/[A-Z]/.test(password)) {
    return "Must include at least one uppercase letter";
  }

  if (!/[a-z]/.test(password)) {
    return "Must include at least one lowercase letter";
  }

  if (!/[0-9]/.test(password)) {
    return "Must include at least one number";
  }

  if (!/[@$!%*?&]/.test(password)) {
    return "Must include at least one special character";
  }

  return "";
}