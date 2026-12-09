import { type Accessor, createSignal } from "solid-js";

/**
 * Open / close state of a modal, rendered by ModalDialog (components/Modal.tsx) as a ui-sdk
 * Dialog, which handles outside presses, Escape and the fade. Game code calls show() / hide().
 */
export class MenuModal {
    onShowFn = function() {};
    onHideFn = function(_e?: Event) {};

    /** synchronous: true right after show() */
    visible = false;
    /** reactive, for views that change while the modal is open */
    readonly isOpen: Accessor<boolean>;
    private readonly setOpen: (open: boolean) => void;
    /** false after show(true): an outside press or Escape doesn't close it */
    readonly dismissible: Accessor<boolean>;
    private readonly setDismissible: (dismissible: boolean) => void;

    constructor() {
        [this.isOpen, this.setOpen] = createSignal(false);
        [this.dismissible, this.setDismissible] = createSignal(true);
    }

    onShow(fn: () => void) {
        this.onShowFn = fn;
    }

    onHide(fn: (e?: Event) => void) {
        this.onHideFn = fn;
    }

    isVisible() {
        return this.visible;
    }

    /** `isModal`: an outside press or Escape doesn't close it */
    show(isModal?: boolean) {
        if (this.visible) return;
        this.visible = true;
        this.setDismissible(!isModal);
        this.setOpen(true);
        this.onShowFn();
    }

    hide(e?: Event) {
        if (!this.visible) return;
        this.visible = false;
        this.setOpen(false);
        this.onHideFn(e);
    }
}
