
document.addEventListener("DOMContentLoaded", () => {

    // ---------- Helper Functions ----------

    function openModal(modal) {
        if (modal) {
            modal.classList.remove("hidden");
        }
    }

    function closeModal(modal) {
        if (modal) {
            modal.classList.add("hidden");
        }
    }

    function showMessage(element, message, type = "success") {
        if (!element) return;

        element.textContent = message;
        element.classList.remove(
            "hidden",
            "text-green-600",
            "text-red-600"
        );

        element.classList.add(
            type === "success" ? "text-green-600" : "text-red-600"
        );
    }

    // ---------- Login Page ----------

    const loginForm = document.getElementById("loginForm");
    const forgotModal = document.getElementById("forgotModal");
    const forgotPasswordBtn = document.getElementById("forgotPasswordBtn");
    const closeForgotModal = document.getElementById("closeForgotModal");
    const forgotForm = document.getElementById("forgotForm");

    if (forgotPasswordBtn) {
        forgotPasswordBtn.addEventListener("click", () => {
            openModal(forgotModal);

            const email = document.getElementById("email");
            const resetEmail = document.getElementById("resetEmail");

            if (email && resetEmail && email.value.trim()) {
                resetEmail.value = email.value.trim();
            }
        });
    }

    if (closeForgotModal) {
        closeForgotModal.addEventListener("click", () => {
            closeModal(forgotModal);
        });
    }

    if (loginForm) {
        loginForm.addEventListener("submit", async (event) => {
            event.preventDefault();
            

            const email = document.getElementById("email").value.trim();
            const password = document.getElementById("password").value;
            const message = document.getElementById("loginMessage");
            const errorMassageLogin = document.getElementById('errorMassageLogin')
            const elementErrorMassageLogin = document.getElementById('elementErrorMassageLogin')


            if (!email || !password) {
                showMessage(message, "Please complete all fields.", "error");
                return;
            }

            // Demo only - connect to Django authentication API later.
            showMessage(
                message,
                "Demo mode: authentication is not connected yet.",
                "error"
            );


            try {
                const formData = new FormData(loginForm);
                
                const response = await fetch(loginUrl, {
                    method: 'POST',
                    body: formData
                })
                
                const data = await response.json();

                // console.log(data)

                if (response.ok) {
                    window.location.href = data.redirect_url

                } else {
                    elementErrorMassageLogin.classList.remove('hidden')
                    for (const field in data.messages) {
                        data.messages[field].forEach(error => {
                        errorMassageLogin.textContent = error.message
                        })
                    }

                }
                
                
            } catch (e){
                console.error('error login: ', e)
                
            }
        });
    }

    if (forgotForm) {
        forgotForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            const email = document.getElementById("resetEmail").value.trim();
            const message = document.getElementById("forgotMessage");
            const formData = new FormData(forgotForm)
        
            if (!email) {
                showMessage(message, "Please enter your email.", "error");
                return;
            }

            // Demo only - connect to Django password reset API later.
            // showMessage(
            //     message,
            //     "Password recovery is not connected yet.",
            //     "error"
            // );

            try {

                const response = await fetch(forgotPasswordUrl, {
                    method: 'POST',
                    body: formData
                })
                // console.log('Status:', response.status);
                // console.log('Content-Type:', response.headers.get('content-type'));
                const data = await  response.json()

                if (response.ok) {
                    
                } else {
                    console.log(data)
                }

            } catch(e) {
                console.error('error : ', e)
            }
        });
    }

    // ---------- Register Page ----------

    const registerForm = document.getElementById("registerForm");
    const registerMessage = document.getElementById("registerMessage");

    if (registerForm) {
        registerForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const fullName = document.getElementById("fullName").value.trim();
            const username = document.getElementById("username").value.trim();
            const email = document.getElementById("registerEmail").value.trim();
            const password = document.getElementById("registerPassword").value;
            const confirmPassword = document.getElementById("confirmPassword").value;
            const acceptTerms = document.getElementById("acceptTerms").checked;

            if (!fullName || !username || !email || !password || !confirmPassword) {
                showMessage(
                    registerMessage,
                    "Please complete all fields.",
                    "error"
                );
                return;
            }

            if (username.length < 3) {
                showMessage(
                    registerMessage,
                    "Username must contain at least 3 characters.",
                    "error"
                );
                return;
            }

            if (password.length < 8) {
                showMessage(
                    registerMessage,
                    "Password must contain at least 8 characters.",
                    "error"
                );
                return;
            }

            if (password !== confirmPassword) {
                showMessage(
                    registerMessage,
                    "Passwords do not match.",
                    "error"
                );
                return;
            }

            if (!acceptTerms) {
                showMessage(
                    registerMessage,
                    "You must accept the Terms & Conditions.",
                    "error"
                );
                return;
            }

            // Demo only - connect to Django registration API later.
            showMessage(
                registerMessage,
                "Demo mode: registration is not connected yet.",
                "error"
            );
        });
    }

    // ---------- Terms Modal login ----------

    const termsModal = document.getElementById("termsModal");
    const openTermsBtn = document.getElementById("openTermsBtn");
    const closeTermsModal = document.getElementById("closeTermsModal");
    const closeTermsBottom = document.getElementById("closeTermsBottom");

    if (openTermsBtn) {
        openTermsBtn.addEventListener("click", () => {
            openModal(termsModal);
        });
    }

    if (closeTermsModal) {
        closeTermsModal.addEventListener("click", () => {
            closeModal(termsModal);
        });
    }

    if (closeTermsBottom) {
        closeTermsBottom.addEventListener("click", () => {
            closeModal(termsModal);
        });
    }

    // ---------- Close Modal on Outside Click ----------

    [forgotModal, termsModal].forEach((modal) => {
        if (!modal) return;

        modal.addEventListener("click", (event) => {
            if (event.target === modal) {
                closeModal(modal);
            }
        });
    });

    // ---------- Close Modal with Escape ----------

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeModal(forgotModal);
            closeModal(termsModal);
        }
    });


    // -------- terms modal register ----------
    const verificationModal = document.getElementById('verificationModal')

    const verificationForm = document.getElementById('verificationForm')

    const closeVerificationModal = document.getElementById('closeVerificationModal')
    
    const verificationMessage = document.getElementById('verificationMessage')

    const closeVerificationMessage = document.getElementById('closeVerificationMessage')



    if (closeVerificationModal) {

        closeVerificationModal.addEventListener('click', () =>
            // close verification modal here 
            
            closeModal(verificationModal)
        );
    }

    if (closeVerificationMessage) {
        closeVerificationMessage.addEventListener('click', () =>
            // close verification massage modal here
            
            closeModal(verificationMessage)
        )
    }

    
    registerForm.addEventListener("submit", async (e) => {
        e.preventDefault()

        const formData = new FormData(registerForm)

        const response = await fetch('', {
            method: 'POST',
            body:formData
        })

        const data = await response.json();
        console.log(data)
        if (data.success) {
            verificationModal.classList.remove('hidden')
        } else {
            console.log('error message :',data)
            for (const field in data.errors) {
                data.errors[field].forEach(error => { 
                    const errorElement = document.getElementById(`errorMassageRegister`);
                    const elementErrorMassageRegister = document.getElementById(`elementErrorMassageRegister`);
                    elementErrorMassageRegister.classList.remove('hidden')
                    if (errorElement) {
                        errorElement.textContent = error.message;
                    }
                });
            }

        }
        startOtpTimer(10);

    })
    

    // ------ get data ------
    const messageError = document.getElementById('MessageError')
    verificationForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // --------- get Email value ----------
        
        const registeredEmail = document.getElementById('registerEmail').value;
        const formData = new FormData(verificationForm)
        formData.append('email', registeredEmail)

        
        const response = await fetch(verificationUrl, {
            method: 'POST',
            body: formData
        })

        const data = await response.json();

        if (!data.success) {
            verificationMessage.classList.remove('hidden')
            messageError.textContent = data.message
            setTimeout(() => {
                verificationMessage.classList.add('hidden')
            },3000)
        } else {
            window.location.href = data.redirect_url
        }
    })


    // -------- resend verification code ---------
    const resendVerificationCode = document.getElementById('resendVerificationCode')
    const otpTimer = document.getElementById('otpTimer')

    let expiryInterval = null

    function startOtpTimer(durationInSeconds = 120) { 
        clearInterval(expiryInterval)

        let remainingSeconds = durationInSeconds;
        resendVerificationCode.classList.add('hidden');
        otpTimer.classList.remove('text-rose-400');
        otpTimer.classList.add('text-indigo-400');
        otpTimer.classList.remove('hidden');  

        function renderTime() {
            const minutes = Math.floor(remainingSeconds / 60);
            const seconds = remainingSeconds % 60;
            otpTimer.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

            if (remainingSeconds <= 15) {
                otpTimer.classList.replace('text-indigo-400', 'text-rose-400');
            }
        }
        renderTime();

            expiryInterval = setInterval(() => {
                remainingSeconds--;

                if (remainingSeconds >= 0) {
                    renderTime();
                } else {

                    clearInterval(expiryInterval);
                    resendVerificationCode.classList.remove('hidden');  
                    otpTimer.classList.add('hidden')
                }
            }, 1000);

    }

    

    resendVerificationCode.addEventListener('click', async () => { 

        const registeredEmail = document.getElementById('registerEmail').value;
        const formData = new FormData()
        formData.append('email', registeredEmail)
        const csrfToken = document.querySelector('#csrfForm [name=csrfmiddlewaretoken]').value;

        try {

            const response = await fetch(ResentOtpCodeUrl, {
                method: 'POST',
                headers: {'X-CSRFToken': csrfToken},
                body: formData
            })
            

            const data = await response.json(); 

            if (response.ok) { 
                startOtpTimer(10)
            } else {
                verificationMessage.classList.remove('hidden')
                messageError.textContent = data.message
                setTimeout(() => {
                    verificationMessage.classList.add('hidden')
                },3000)
            }
        
        
        } catch (error) {

            // console.log('Error resending OTP:', error);

            verificationMessage.classList.remove('hidden');
            messageError.textContent = 'Network error. Please try again.'

            setTimeout(() => {
                verificationMessage.classList.add('hidden');
            }, 3000);
        }

    })

});