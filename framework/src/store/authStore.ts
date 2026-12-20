import { create } from 'zustand';
import { normalizeEmail, simulateLogin } from '../lib/auth';
import { clearStoredSession, readStoredSession, saveSession } from '../lib/storage';
import { validateEmail, validatePassword } from '../lib/validation';
import type { FormStatusType, StoredSession } from '../types';
import { useUiStore } from './uiStore';

export type FocusField = 'email' | 'password';
export type ShakeTarget = 'email' | 'password' | 'form';

export interface FocusRequest {
    readonly field: FocusField;
    readonly select: boolean;
    readonly token: number;
}

export interface ShakeRequest {
    readonly targets: readonly ShakeTarget[];
    readonly token: number;
}

export interface AuthStateData {
    readonly email: string;
    readonly password: string;
    readonly remember: boolean;
    readonly emailError: string;
    readonly passwordError: string;
    readonly statusMessage: string;
    readonly statusType: FormStatusType;
    readonly isLoading: boolean;
    readonly session: StoredSession | null;
    readonly isPasswordVisible: boolean;
    readonly focusRequest: FocusRequest | null;
    readonly shakeRequest: ShakeRequest | null;
}

export interface AuthActions {
    readonly setEmail: (value: string) => void;
    readonly setPassword: (value: string) => void;
    readonly blurEmail: () => void;
    readonly blurPassword: () => void;
    readonly setRemember: (remember: boolean) => void;
    readonly togglePasswordVisibility: () => void;
    readonly setStatus: (message: string, type?: FormStatusType) => void;
    readonly handleSocialClick: (provider: string) => void;
    readonly submit: () => Promise<void>;
    readonly logout: () => void;
    readonly restoreSession: () => void;
}

type AuthState = AuthStateData & AuthActions;

export const authStoreInitialState: AuthStateData = {
    email: '',
    password: '',
    remember: false,
    emailError: '',
    passwordError: '',
    statusMessage: '',
    statusType: 'info',
    isLoading: false,
    session: null,
    isPasswordVisible: false,
    focusRequest: null,
    shakeRequest: null,
};

let loginAttemptId = 0;
let focusToken = 0;
let shakeToken = 0;

const nextFocusRequest = (field: FocusField, select = false): FocusRequest => {
    focusToken += 1;
    return { field, select, token: focusToken };
};

const nextShakeRequest = (targets: readonly ShakeTarget[]): ShakeRequest => {
    shakeToken += 1;
    return { targets, token: shakeToken };
};

/** Стейт авторизации: поля формы, ошибки, сессия и асинхронный вход. */
export const useAuthStore = create<AuthState>()((set, get) => ({
    ...authStoreInitialState,
    setEmail: (value) => {
        set((state) => ({
            email: value,
            emailError: state.emailError ? validateEmail(value) : '',
        }));
    },
    setPassword: (value) => {
        set((state) => ({
            password: value,
            passwordError: state.passwordError ? validatePassword(value) : '',
        }));
    },
    blurEmail: () => {
        set({ emailError: validateEmail(get().email) });
    },
    blurPassword: () => {
        set({ passwordError: validatePassword(get().password) });
    },
    setRemember: (remember) => {
        set({ remember });
    },
    togglePasswordVisibility: () => {
        set((state) => ({ isPasswordVisible: !state.isPasswordVisible }));
    },
    setStatus: (message, type = 'info') => {
        set({ statusMessage: message, statusType: type });
    },
    handleSocialClick: (provider) => {
        set({
            statusMessage: `Вход через ${provider} в демо-режиме недоступен. Используйте почту и пароль.`,
            statusType: 'info',
        });
    },
    submit: async () => {
        const { email, password, remember } = get();
        const emailMessage = validateEmail(email);
        const passwordMessage = validatePassword(password);

        if (emailMessage || passwordMessage) {
            const targets: ShakeTarget[] = [];
            if (emailMessage) targets.push('email');
            if (passwordMessage) targets.push('password');

            set({
                emailError: emailMessage,
                passwordError: passwordMessage,
                statusMessage: 'Проверьте выделенные поля и попробуйте снова.',
                statusType: 'error',
                focusRequest: nextFocusRequest(emailMessage ? 'email' : 'password'),
                shakeRequest: nextShakeRequest(targets),
            });
            return;
        }

        loginAttemptId += 1;
        const attemptId = loginAttemptId;

        set({
            statusMessage: 'Проверяем данные…',
            statusType: 'info',
            isLoading: true,
        });

        const isSuccess = await simulateLogin(email, password);

        // Если пользователь успел начать новый вход или выйти, старый ответ игнорируем.
        if (attemptId !== loginAttemptId) {
            return;
        }

        set({ isLoading: false });

        if (!isSuccess) {
            set({
                statusMessage: 'Неверный email или пароль. Проверьте данные и попробуйте ещё раз.',
                statusType: 'error',
                focusRequest: nextFocusRequest('password', true),
                shakeRequest: nextShakeRequest(['form']),
            });
            return;
        }

        const normalizedEmail = normalizeEmail(email);
        const storageName = saveSession(normalizedEmail, password, remember);
        const session: StoredSession = {
            email: normalizedEmail,
            password,
            savedAt: new Date().toISOString(),
            storageName: storageName ?? 'sessionStorage',
        };

        set({
            session,
            statusMessage: `Добро пожаловать, ${normalizedEmail}! Вход выполнен.`,
            statusType: 'success',
        });

        const ui = useUiStore.getState();
        ui.triggerConfetti();

        if (storageName) {
            ui.showToast(`Вход выполнен! Данные сохранены в ${storageName}.`);
        } else {
            ui.showToast('Вход выполнен, но браузер запретил сохранение данных.');
        }
    },
    logout: () => {
        loginAttemptId += 1;
        clearStoredSession();
        set({
            email: '',
            password: '',
            remember: false,
            emailError: '',
            passwordError: '',
            statusMessage: 'Вы вышли из аккаунта. Сохранённые данные удалены.',
            statusType: 'info',
            isLoading: false,
            session: null,
            isPasswordVisible: false,
            focusRequest: nextFocusRequest('email'),
            shakeRequest: null,
        });
        useUiStore.getState().showToast('Вы вышли из аккаунта.');
    },
    restoreSession: () => {
        const stored = readStoredSession();

        if (!stored) {
            return;
        }

        set({
            email: stored.email,
            password: stored.password,
            remember: stored.storageName === 'localStorage',
            session: stored,
            statusMessage: `С возвращением! Данные для ${stored.email} восстановлены.`,
            statusType: 'info',
        });
    },
}));
