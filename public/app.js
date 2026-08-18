document.addEventListener("DOMContentLoaded", () => {

  const loginTab = document.getElementById("loginTab");
  const registerTab = document.getElementById("registerTab");

  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");

  const message = document.getElementById("message");

  // ================= TOGGLE =================
  if (loginTab && registerTab) {
    loginTab.onclick = () => {
      loginForm.classList.remove("hidden");
      registerForm.classList.add("hidden");

      loginTab.classList.add("bg-emerald-500");
      registerTab.classList.remove("bg-emerald-500");
    };

    registerTab.onclick = () => {
      registerForm.classList.remove("hidden");
      loginForm.classList.add("hidden");

      registerTab.classList.add("bg-emerald-500");
      loginTab.classList.remove("bg-emerald-500");
    };
  }

  // ================= LOGIN =================
  if (loginForm) {
    loginForm.onsubmit = async (e) => {
      e.preventDefault();

      const email = e.target[0].value;
      const password = e.target[1].value;

      try {
        const res = await fetch("/auth/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        });

        const data = await res.json();

        if (!res.ok) {
          message.innerText = data.message || "Invalid email or password";
          return;
        }

        localStorage.setItem("token", data.data.token);
        localStorage.setItem("user", JSON.stringify(data.data.user));

       window.location.href = "/shows.html";
      }catch (err) {
  console.error(err);
  message.innerText = "Server error";
}
    };
  }

  // ================= REGISTER =================
  if (registerForm) {
    registerForm.onsubmit = async (e) => {
      e.preventDefault();

      const name = e.target[0].value;
      const email = e.target[1].value;
      const password = e.target[2].value;

      try {
        const res = await fetch("/auth/register", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ name, email, password }),
        });

        const data = await res.json();

        if (!res.ok) {
          message.innerText = data.message || "Registration failed";
          return;
        }

        message.innerText = "Registered successfully! Please login.";
        loginTab.click();
      } catch (err) {
        message.innerText = "Server error";
      }
    };
  }

});