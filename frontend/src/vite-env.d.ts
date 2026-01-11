/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_API_BASE_URL: string
    readonly VITE_CONTRACT_ADDRESS: string
    readonly VITE_SEPOLIA_RPC_URL: string
    // more env variables...
}

interface ImportMeta {
    readonly env: ImportMetaEnv
}
