const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const usernamePattern = /^[a-zA-Z0-9_]{3,20}$/;

export const validateLoginForm = ({ emailOrUsername, password }) => {
  const errors = {};

  if (!emailOrUsername.trim()) {
    errors.emailOrUsername = "Email or username is required.";
  }

  if (!password) {
    errors.password = "Password is required.";
  } else if (password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  }

  return errors;
};

export const validateRegisterForm = ({ name, email, username, password, role, companyName, designation }) => {
  const errors = {};

  if (!name.trim()) {
    errors.name = "Full name is required.";
  }

  if (!email.trim()) {
    errors.email = "Email is required.";
  } else if (!emailPattern.test(email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!username.trim()) {
    errors.username = "Username is required.";
  } else if (!usernamePattern.test(username.trim())) {
    errors.username = "Use 3-20 letters, numbers, or underscores.";
  }

  if (!password) {
    errors.password = "Password is required.";
  } else if (password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  }

  if (role === "recruiter") {
    if (!companyName.trim()) {
      errors.companyName = "Company name is required for recruiters.";
    }
    if (!designation.trim()) {
      errors.designation = "Designation is required for recruiters.";
    }
  }

  return errors;
};
