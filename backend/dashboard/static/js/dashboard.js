document.addEventListener("DOMContentLoaded", () => {
    // ---------- Modal Helpers ----------

    const modals = document.querySelectorAll(".modal-overlay");

    function openModal(modal) {
        if (!modal) return;
        modal.classList.remove("hidden");
        document.body.style.overflow = "hidden";
    }

    function closeModal(modal) {
        if (!modal) return;
        modal.classList.add("hidden");

        const hasOpenModal = Array.from(modals).some(
            (m) => !m.classList.contains("hidden")
        );
        if (!hasOpenModal) {
            document.body.style.overflow = "";
        }
    }

    function closeAllModals() {
        modals.forEach((modal) => modal.classList.add("hidden"));
        document.body.style.overflow = "";
    }

    // Close buttons via data-close attribute
    document.querySelectorAll("[data-close]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const modalId = btn.getAttribute("data-close");
            const modal = document.getElementById(modalId);
            closeModal(modal);
        });
    });

    // Close modal on outside click (overlay)
    modals.forEach((modal) => {
        modal.addEventListener("click", (event) => {
            if (event.target === modal) {
                closeModal(modal);
            }
        });
    });

    // Close modal on Escape key
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeAllModals();
        }
    });

    // ---------- Modal Elements & Triggers ----------

    const editProfileBtn = document.getElementById("editProfileBtn");
    const editProfileModal = document.getElementById("editProfileModal");
    const editProfileForm = document.getElementById("editProfileForm");

    const openResetPasswordBtn = document.getElementById("openResetPasswordBtn");
    const resetPasswordModal = document.getElementById("resetPasswordModal");
    const resetPasswordForm = document.getElementById("resetPasswordForm");
    const resetPasswordMessage = document.getElementById("resetPasswordMessage");

    const addProjectBtn = document.getElementById("addProjectBtn");
    const addProjectModal = document.getElementById("addProjectModal");
    const addProjectForm = document.getElementById("addProjectForm");
    const myProjectsContainer = document.getElementById("myProjectsContainer");

    const writeBlogBtn = document.getElementById("writeBlogBtn");
    const writeArticleModal = document.getElementById("writeArticleModal");
    const writeArticleForm = document.getElementById("writeArticleForm");
    const myBlogsContainer = document.getElementById("myBlogsContainer");

    const resumeBtn = document.getElementById("resumeBtn");
    const resumeModal = document.getElementById("resumeModal");
    const printResumeBtn = document.getElementById("printResumeBtn");

    if (editProfileBtn) {
        editProfileBtn.addEventListener("click", () => {
            populateEditProfileForm();
            openModal(editProfileModal);
        });
    }

    if (openResetPasswordBtn) {
        openResetPasswordBtn.addEventListener("click", () => {
            if (resetPasswordForm) resetPasswordForm.reset();
            if (resetPasswordMessage) {
                resetPasswordMessage.textContent = "";
                resetPasswordMessage.classList.add("hidden");
                resetPasswordMessage.classList.remove("text-red-500", "text-green-600");
            }
            closeModal(editProfileModal);
            openModal(resetPasswordModal);
        });
    }

    if (addProjectBtn) {
        addProjectBtn.addEventListener("click", () => openModal(addProjectModal));
    }

    if (writeBlogBtn) {
        writeBlogBtn.addEventListener("click", () => openModal(writeArticleModal));
    }

    if (resumeBtn) {
        resumeBtn.addEventListener("click", () => {
            populateResumePreview();
            openModal(resumeModal);
        });
    }

    // ---------- Edit Profile Form ----------

    function getProfileElements() {
        const profileCard = document.querySelector("main section.content-card");
        if (!profileCard) return {};

        const avatarEl = profileCard.querySelector(".avatar-placeholder");
        const nameEl = profileCard.querySelector("h1");
        const titleEl = profileCard.querySelector("h1 + p");
        const bioEl = titleEl?.nextElementSibling;
        const aboutEl = Array.from(profileCard.querySelectorAll("h2")).find(
            (h) => h.textContent.trim().toLowerCase() === "about me"
        )?.nextElementSibling;
        const skillsHeading = Array.from(profileCard.querySelectorAll("h2")).find(
            (h) => h.textContent.trim().toLowerCase() === "technical skills"
        );
        const skillsContainer = skillsHeading?.nextElementSibling;
        const linkElements = Array.from(profileCard.querySelectorAll("h1 ~ div a"));

        return { avatarEl, nameEl, titleEl, bioEl, aboutEl, skillsContainer, linkElements };
    }

    function populateEditProfileForm() {
        const { nameEl, titleEl, bioEl, aboutEl, skillsContainer, linkElements } =
            getProfileElements();

        const nameInput = document.getElementById("profileNameInput");
        const titleInput = document.getElementById("profileTitleInput");
        const bioInput = document.getElementById("profileBioInput");
        const aboutInput = document.getElementById("profileAboutInput");
        const skillsInput = document.getElementById("profileSkillsInput");
        const githubInput = document.getElementById("profileGithubInput");
        const linkedinInput = document.getElementById("profileLinkedinInput");
        const websiteInput = document.getElementById("profileWebsiteInput");

        if (nameInput && nameEl) nameInput.value = nameEl.textContent.trim();
        if (titleInput && titleEl) titleInput.value = titleEl.textContent.trim();
        if (bioInput && bioEl) bioInput.value = bioEl.textContent.trim();
        if (aboutInput && aboutEl) aboutInput.value = aboutEl.textContent.trim();

        if (skillsInput && skillsContainer) {
            const skills = Array.from(skillsContainer.querySelectorAll(".tech-tag")).map(
                (el) => el.textContent.trim()
            );
            skillsInput.value = skills.join(", ");
        }

        const linkMap = {
            github: githubInput,
            linkedin: linkedinInput,
            website: websiteInput,
        };

        (linkElements || []).forEach((link) => {
            const key = link.textContent.trim().toLowerCase();
            const input = linkMap[key];
            const href = link.getAttribute("href") || "";
            if (input) {
                input.value = href && href !== "#" ? href : "";
            }
        });
    }

    if (editProfileForm) {
        editProfileForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const { avatarEl, nameEl, titleEl, bioEl, aboutEl, skillsContainer, linkElements } =
                getProfileElements();

            const name = document.getElementById("profileNameInput").value.trim();
            const title = document.getElementById("profileTitleInput").value.trim();
            const bio = document.getElementById("profileBioInput").value.trim();
            const about = document.getElementById("profileAboutInput").value.trim();
            const skillsRaw = document.getElementById("profileSkillsInput").value.trim();
            const github = document.getElementById("profileGithubInput").value.trim();
            const linkedin = document.getElementById("profileLinkedinInput").value.trim();
            const website = document.getElementById("profileWebsiteInput").value.trim();

            if (!name || !title || !bio || !about) return;

            if (nameEl) nameEl.textContent = name;
            if (titleEl) titleEl.textContent = title;
            if (bioEl) bioEl.textContent = bio;
            if (aboutEl) aboutEl.textContent = about;

            if (avatarEl) {
                const initials = name
                    .split(/\s+/)
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((part) => part[0].toUpperCase())
                    .join("");
                if (initials) avatarEl.textContent = initials;
            }

            if (skillsContainer) {
                skillsContainer.innerHTML = "";
                skillsRaw
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean)
                    .forEach((skill) => {
                        const tag = document.createElement("span");
                        tag.className = "tech-tag";
                        tag.textContent = skill;
                        skillsContainer.appendChild(tag);
                    });
            }

            const updatedLinks = { github, linkedin, website };
            (linkElements || []).forEach((link) => {
                const key = link.textContent.trim().toLowerCase();
                if (key in updatedLinks) {
                    link.setAttribute("href", updatedLinks[key] || "#");
                }
            });

            closeModal(editProfileModal);
        });
    }

    // ---------- Reset Password Form ----------

    if (resetPasswordForm) {
        resetPasswordForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const currentPassword = document.getElementById("currentPasswordInput").value;
            const newPassword = document.getElementById("newPasswordInput").value;
            const confirmPassword = document.getElementById("confirmPasswordInput").value;

            const showResetMessage = (text, isError = false) => {
                if (!resetPasswordMessage) return;
                resetPasswordMessage.textContent = text;
                resetPasswordMessage.classList.remove("hidden", "text-red-500", "text-green-600");
                resetPasswordMessage.classList.add(isError ? "text-red-500" : "text-green-600");
            };

            if (!currentPassword) {
                showResetMessage("Please enter your current password.", true);
                return;
            }

            if (newPassword.length < 8) {
                showResetMessage("Password must be at least 8 characters.", true);
                return;
            }

            if (newPassword !== confirmPassword) {
                showResetMessage("Passwords do not match.", true);
                return;
            }

            showResetMessage("Password updated successfully (frontend only).", false);
            resetPasswordForm.reset();

            setTimeout(() => {
                closeModal(resetPasswordModal);
            }, 900);
        });
    }

    // ---------- Add Project Form ----------

    if (addProjectForm && myProjectsContainer) {
        addProjectForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const title = document.getElementById("projectTitle").value.trim();
            const description = document.getElementById("projectDescription").value.trim();
            const technologiesRaw = document.getElementById("projectTechnologies").value.trim();
            const githubUrl = document.getElementById("projectGithub").value.trim();
            const demoUrl = document.getElementById("projectDemo").value.trim();

            if (!title || !description || !technologiesRaw) return;

            const card = document.createElement("article");
            card.className = "content-card p-5";

            const heading = document.createElement("h3");
            heading.className = "font-bold text-lg";
            heading.textContent = title;
            card.appendChild(heading);

            const desc = document.createElement("p");
            desc.className = "text-gray-500 text-sm mt-3";
            desc.textContent = description;
            card.appendChild(desc);

            const techList = technologiesRaw
                .split(",")
                .map((tech) => tech.trim())
                .filter(Boolean);

            if (techList.length > 0) {
                const tagsWrapper = document.createElement("div");
                tagsWrapper.className = "flex flex-wrap gap-2 mt-4";

                techList.forEach((tech) => {
                    const tag = document.createElement("span");
                    tag.className = "tech-tag";
                    tag.textContent = tech;
                    tagsWrapper.appendChild(tag);
                });

                card.appendChild(tagsWrapper);
            }

            if (githubUrl || demoUrl) {
                const linksWrapper = document.createElement("div");
                linksWrapper.className = "flex flex-wrap gap-4 mt-4 text-sm";

                if (githubUrl) {
                    const githubLink = document.createElement("a");
                    githubLink.href = githubUrl;
                    githubLink.target = "_blank";
                    githubLink.rel = "noopener noreferrer";
                    githubLink.className = "text-primary hover:underline";
                    githubLink.textContent = "GitHub";
                    linksWrapper.appendChild(githubLink);
                }

                if (demoUrl) {
                    const demoLink = document.createElement("a");
                    demoLink.href = demoUrl;
                    demoLink.target = "_blank";
                    demoLink.rel = "noopener noreferrer";
                    demoLink.className = "text-primary hover:underline";
                    demoLink.textContent = "Live Demo";
                    linksWrapper.appendChild(demoLink);
                }

                card.appendChild(linksWrapper);
            }

            myProjectsContainer.prepend(card);
            addProjectForm.reset();
            closeModal(addProjectModal);
        });
    }

    // ---------- Write Article Form ----------

    if (writeArticleForm && myBlogsContainer) {
        writeArticleForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const title = document.getElementById("articleTitle").value.trim();
            const category = document.getElementById("articleCategory").value.trim();
            const summary = document.getElementById("articleSummary").value.trim();
            const content = document.getElementById("articleContent").value.trim();

            if (!title || !category || !summary || !content) return;

            const card = document.createElement("article");
            card.className = "content-card p-5";

            const header = document.createElement("div");
            header.className = "flex flex-wrap items-center justify-between gap-2";

            const heading = document.createElement("h3");
            heading.className = "font-bold";
            heading.textContent = title;
            header.appendChild(heading);

            const badge = document.createElement("span");
            badge.className = "tech-tag";
            badge.textContent = category;
            header.appendChild(badge);

            card.appendChild(header);

            const desc = document.createElement("p");
            desc.className = "text-gray-500 text-sm mt-2";
            desc.textContent = summary;
            card.appendChild(desc);

            myBlogsContainer.prepend(card);
            writeArticleForm.reset();
            closeModal(writeArticleModal);
        });
    }

    // ---------- Build My Resume Modal ----------

    function populateResumePreview() {
        const resumeName = document.getElementById("resumeName");
        const resumeTitle = document.getElementById("resumeTitle");
        const resumeAbout = document.getElementById("resumeAbout");
        const resumeSkills = document.getElementById("resumeSkills");
        const resumeProjects = document.getElementById("resumeProjects");
        const resumeLinks = document.getElementById("resumeLinks");

        const profileCard = document.querySelector("main section.content-card");
        if (!profileCard) return;

        const nameEl = profileCard.querySelector("h1");
        const titleEl = profileCard.querySelector("h1 + p");
        const aboutEl = Array.from(profileCard.querySelectorAll("h2")).find(
            (h) => h.textContent.trim().toLowerCase() === "about me"
        )?.nextElementSibling;
        const skillsHeading = Array.from(profileCard.querySelectorAll("h2")).find(
            (h) => h.textContent.trim().toLowerCase() === "technical skills"
        );
        const skillTags = skillsHeading?.nextElementSibling
            ? Array.from(skillsHeading.nextElementSibling.querySelectorAll(".tech-tag")).map(
                  (el) => el.textContent.trim()
              )
            : [];
        const profileLinks = Array.from(
            profileCard.querySelectorAll("h1 ~ div a")
        );

        if (resumeName && nameEl) {
            resumeName.textContent = nameEl.textContent.trim();
        }
        if (resumeTitle && titleEl) {
            resumeTitle.textContent = titleEl.textContent.trim();
        }
        if (resumeAbout && aboutEl) {
            resumeAbout.textContent = aboutEl.textContent.trim();
        }
        if (resumeSkills) {
            resumeSkills.textContent = skillTags.join(" • ");
        }

        if (resumeProjects && myProjectsContainer) {
            resumeProjects.innerHTML = "";
            const projectCards = myProjectsContainer.querySelectorAll("article");

            projectCards.forEach((proj) => {
                const projTitle = proj.querySelector("h3")?.textContent.trim() || "";
                const projDesc = proj.querySelector("p")?.textContent.trim() || "";

                const item = document.createElement("div");
                const strong = document.createElement("strong");
                strong.textContent = projTitle;
                item.appendChild(strong);

                if (projDesc) {
                    const p = document.createElement("p");
                    p.className = "text-gray-500";
                    p.textContent = projDesc;
                    item.appendChild(p);
                }

                resumeProjects.appendChild(item);
            });
        }

        if (resumeLinks) {
            resumeLinks.innerHTML = "";
            profileLinks.forEach((link) => {
                const row = document.createElement("div");
                const label = document.createElement("strong");
                label.textContent = `${link.textContent.trim()}: `;
                row.appendChild(label);

                const href = link.getAttribute("href") || "#";
                const text = document.createElement("span");
                text.textContent = href;
                row.appendChild(text);

                resumeLinks.appendChild(row);
            });
        }
    }

    if (printResumeBtn) {
        printResumeBtn.addEventListener("click", () => {
            window.print();
        });
    }
});
