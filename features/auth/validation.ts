const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface LoginInputValues {
  email: string;
  password: string;
}

interface SignupInputValues {
  name: string;
  email: string;
  password: string;
  passwordConfirmation: string;
}

function validateEmail(email: string) {
  if (!email.trim()) {
    return "Informe o e-mail.";
  }

  if (!emailRegex.test(email.trim())) {
    return "Informe um e-mail válido.";
  }

  return null;
}

export function validateLogin(values: LoginInputValues) {
  const emailError = validateEmail(values.email);

  if (emailError) {
    return emailError;
  }

  if (!values.password) {
    return "Informe a senha.";
  }

  return null;
}

export function validateSignup(values: SignupInputValues) {
  if (values.name.trim().length < 3) {
    return "O nome deve ter pelo menos 3 caracteres.";
  }

  const emailError = validateEmail(values.email);

  if (emailError) {
    return emailError;
  }

  if (values.password.length < 8) {
    return "A senha deve ter pelo menos 8 caracteres.";
  }

  if (values.password !== values.passwordConfirmation) {
    return "As senhas não coincidem.";
  }

  return null;
}
