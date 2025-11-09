import React, { useState, useEffect } from "react";
import "./index.css";

function validateName(name) {
  if (!name || name.trim().length === 0) return "Name is required";
  if (name.trim().length < 2) return "Name must be at least 2 characters";
  return "";
}
function validateEmail(email) {
  if (!email) return "Email is required";
  // simple regex for email validation
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email) ? "" : "Enter a valid email";
}
function validatePassword(pw) {
  if (!pw) return "Password is required";
  if (pw.length < 8) return "Password must be at least 8 characters";
  return "";
}
function validateConfirm(pw, confirm) {
  if (!confirm) return "Please confirm your password";
  if (pw !== confirm) return "Passwords do not match";
  return "";
}
function passwordStrength(password) {

  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  let label = "Weak";
  let className = "str-weak";
  let percent = Math.min(100, (score / 3) * 100);
  if (score >= 2) { label = "Medium"; className = "str-medium"; }
  if (score >= 3) { label = "Strong"; className = "str-strong"; }
  if (password.length === 0) { label = ""; percent = 0; className = ""; }
  return { score, label, percent, className };
}

export default function App() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [terms, setTerms] = useState(false);
  const [profileFile, setProfileFile] = useState(null);
  const [profilePreview, setProfilePreview] = useState(null);

  const [errors, setErrors] = useState({
    name: "Name is required",
    email: "Email is required",
    password: "Password is required",
    confirm: "Please confirm your password",
  });

  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setErrors((prev) => ({ ...prev, name: validateName(name) }));
  }, [name]);

  useEffect(() => {
    setErrors((prev) => ({ ...prev, email: validateEmail(email) }));
  }, [email]);

  useEffect(() => {
    setErrors((prev) => ({ ...prev, password: validatePassword(password) }));
  }, [password]);

  useEffect(() => {
    setErrors((prev) => ({ ...prev, confirm: validateConfirm(password, confirm) }));
  }, [confirm, password]);

  useEffect(() => {
    if (!profileFile) {
      setProfilePreview(null);
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => setProfilePreview(e.target.result);
    reader.readAsDataURL(profileFile);

    return () => {

    };
  }, [profileFile]);

  const strength = passwordStrength(password);

  const isValidForm = () => {

    const noErrors = Object.values(errors).every((e) => e === "");
    return noErrors && terms;
  };

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (!f) {
      setProfileFile(null);
      return;
    }

    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!validTypes.includes(f.type)) {
      alert("Only JPG/PNG/WEBP images allowed for profile picture.");
      e.target.value = null;
      return;
    }
    if (f.size > 2 * 1024 * 1024) {
      alert("Profile picture must be smaller than 2MB.");
      e.target.value = null;
      return;
    }
    setProfileFile(f);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const nameErr = validateName(name);
    const emailErr = validateEmail(email);
    const pwErr = validatePassword(password);
    const confirmErr = validateConfirm(password, confirm);

    setErrors({
      name: nameErr,
      email: emailErr,
      password: pwErr,
      confirm: confirmErr,
    });

    if (nameErr || emailErr || pwErr || confirmErr || !terms) {

      return;
    }

    setSubmitted(true);
  };

  return (
    <div className="app">
      <div className="card">
        <div className="header">
          <div className="logo">DR</div>
          <div>
            <h1>Mini Greeting — Registration</h1>
            <div className="small">Create an account to receive a personalized greeting</div>
          </div>
        </div>

        {submitted ? (
          <div>
            <div className="success">🎉 Registration successful! Hello, {name.trim()} — welcome aboard.</div>
            <div style={{ marginTop: 12 }}>
              <strong>Your info:</strong>
              <div className="small">Name: {name}</div>
              <div className="small">Email: {email}</div>
              {profilePreview && (
                <div style={{ marginTop: 8 }}>
                  <div className="small">Profile preview:</div>
                  <div className="preview" style={{ marginTop: 6 }}>
                    <img src={profilePreview} alt="Profile preview" />
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-row">
              <div className="form-field">
                <label htmlFor="name">Name</label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setSubmitted(false);
                  }}
                  placeholder="Enter your name"
                />
                {errors.name ? <div className="error">{errors.name}</div> : <div className="hint">Minimum 2 characters</div>}
              </div>

              <div className="form-field">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setSubmitted(false);
                  }}
                  placeholder="you@example.com"
                />
                {errors.email ? <div className="error">{errors.email}</div> : <div className="hint">We'll send a greeting email (demo)</div>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-field">
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setSubmitted(false);
                  }}
                  placeholder="At least 8 characters"
                />
                <div className="password-strength" aria-hidden>
                  <span className={strength.className} style={{ width: `${strength.percent}%` }}></span>
                </div>
                <div className="small">{strength.label ? `Strength: ${strength.label}` : ""}</div>
                {errors.password ? <div className="error">{errors.password}</div> : null}
              </div>

              <div className="form-field">
                <label htmlFor="confirm">Confirm Password</label>
                <input
                  id="confirm"
                  type="password"
                  value={confirm}
                  onChange={(e) => {
                    setConfirm(e.target.value);
                    setSubmitted(false);
                  }}
                  placeholder="Re-enter password"
                />
                {errors.confirm ? <div className="error">{errors.confirm}</div> : null}
              </div>
            </div>

            <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
              <div style={{ flex: "0 0 100px" }}>
                <label>Profile Picture</label>
                <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 6 }}>
                  <div className="preview">
                    {profilePreview ? <img src={profilePreview} alt="preview" /> : <div style={{ padding: 8, color: "#6b7280" }}>No image</div>}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    <input type="file" accept="image/*" onChange={handleFileChange} />
                    <div className="small">JPG/PNG/WebP &lt; 2MB</div>
                  </div>
                </div>
              </div>

              <div style={{ flex: 1 }}>
                <label>&nbsp;</label>
                <div className="terms">
                  <input id="terms" type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
                  <label htmlFor="terms" style={{ margin: 0 }}>I accept the terms and conditions</label>
                </div>
                <div className="small">You must accept terms to register.</div>
              </div>
            </div>

            <div className="controls">
              <button
                type="submit"
                className={`btn btn-primary ${!isValidForm() ? "btn-disabled" : ""}`}
                disabled={!isValidForm()}
                aria-disabled={!isValidForm()}
              >
                Register
              </button>

              <button
                type="button"
                className="btn"
                onClick={() => {
                  // reset form
                  setName("");
                  setEmail("");
                  setPassword("");
                  setConfirm("");
                  setTerms(false);
                  setProfileFile(null);
                  setProfilePreview(null);
                  setSubmitted(false);
                  setErrors({
                    name: "Name is required",
                    email: "Email is required",
                    password: "Password is required",
                    confirm: "Please confirm your password",
                  });
                }}
              >
                Reset
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
