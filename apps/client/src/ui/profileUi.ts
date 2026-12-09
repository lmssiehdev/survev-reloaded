import loadout, { type Item } from "@survev/shared/utils/loadout.ts";
import { type Account, accountView } from "../account.ts";
import { api } from "../api.ts";
import { signInWithDiscord } from "../authClient.ts";
import { device } from "../device.ts";
import { helpers } from "../helpers.ts";
import { follow } from "./controller.ts";
import type { LoadoutMenu } from "./loadoutMenu.ts";
import { createAccountModal, mobileAccountModal, profile, setNameModal, setProfile, setProfileUi } from "./profile.ts";

const usernameErrors: Record<string, string> = {
    failed: "Failed setting username.",
    invalid: "Invalid username.",
    taken: "Name already taken!",
    change_time_not_expired: "Username has already been set recently.",
};

/** keeps the account views' store (./profile.ts) in sync with Account, and runs their actions */
export class ProfileUi {
    constructor(
        public account: Account,
        public loadoutMenu: LoadoutMenu,
    ) {
        follow(() => accountView.status, (status, prev) => {
            if (prev == "loggingIn" && status == "loggedIn") this.onLogin();
        });

        createAccountModal.onHide(() => this.loadoutMenu.hide());

        setProfileUi(this);
        this.updateLoginSupport();
    }

    /** again once site_info says which logins the API has */
    updateLoginSupport() {
        setProfile((p) => {
            p.loginSupported = api.anyLoginSupported();
            p.logins.discord = api.loginSupported("discord");
            p.logins.mock = api.loginSupported("mock");
        });
    }

    onLogin() {
        createAccountModal.hide();
        this.closeAccountMenu();
        if (!this.account.profile.usernameSet) {
            setNameModal.show(true);
        }
    }

    waitOnLogin(cb: () => void) {
        if (this.account.status == "loggingIn") {
            this.account.settled().then(cb);
        } else {
            cb();
        }
    }

    showLoginMenu(opts: { modal?: boolean; link?: boolean }) {
        setProfile((p) => {
            p.loginLink = !!opts.link;
        });
        if (opts.modal) createAccountModal.show();
        else this.openAccountMenu();
    }

    /** the menu under the name; on phones, the account modal */
    openAccountMenu() {
        if (device.mobile) mobileAccountModal.show();
        else {
            setProfile((p) => {
                p.accountMenuOpen = true;
            });
        }
    }

    closeAccountMenu() {
        setProfile((p) => {
            p.accountMenuOpen = false;
        });
    }

    login(method: "discord" | "mock") {
        if (method === "discord") {
            signInWithDiscord();
        } else {
            window.location.href = api.resolveUrl("/api/auth/mock");
        }
    }

    openLoadout() {
        this.loadoutMenu.show();
    }

    /** the player's stats page, or a prompt to log in / pick a name first */
    openMyStats() {
        this.waitOnLogin(() => {
            if (!this.account.loggedIn) {
                this.showLoginMenu({ modal: true });
            } else if (!this.account.profile.usernameSet) {
                setNameModal.show(true);
            } else {
                window.open(`/stats/?slug=${this.account.profile.slug || ""}`, "_blank");
            }
        });
    }

    /** clicking the name: the account's actions when logged in, the login buttons when not */
    toggleAccountMenu() {
        if (profile.accountMenuOpen) {
            this.closeAccountMenu();
            return;
        }
        this.waitOnLogin(() => {
            if (this.account.loggedIn) this.openAccountMenu();
            else this.showLoginMenu({ modal: false });
        });
    }

    changeName() {
        if (this.account.profile.usernameChangeTime > 0) return;
        this.closeAccountMenu();
        mobileAccountModal.hide();
        setProfile((p) => {
            p.nameModalTitle = "index-change-account-name";
        });
        setNameModal.show();
    }

    /** `done` gets the message to show, or nothing when the name was set */
    setUsername(name: string, done: (warning?: string) => void) {
        this.account.setUsername(name, (error) => {
            done(error ? usernameErrors[error] || usernameErrors.failed : undefined);
        });
    }
}
