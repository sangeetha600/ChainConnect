
import "../styles/globals.css";
import Head from "next/head";
import { WagmiProvider } from "wagmi";
import { RainbowKitProvider } from "@rainbow-me/rainbowkit";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import Layout from "../components/Layout/Layout";
import { wagmiClient, chains, rainbowConfig } from "../lib/config";

import "@rainbow-me/rainbowkit/styles.css";

// React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

function MyApp({ Component, pageProps }) {
  return (
    <>
      <Head>
        <link rel="icon" href="/logo.png" />
      </Head>

      <WagmiProvider config={wagmiClient}>
        <QueryClientProvider client={queryClient}>
          <RainbowKitProvider chains={chains} {...rainbowConfig}>
            <Layout>
              <Component {...pageProps} />
            </Layout>

            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: { background: "#363636", color: "#fff" },
                success: {
                  duration: 3000,
                  iconTheme: { primary: "#4ade80", secondary: "#fff" },
                },
                error: {
                  duration: 5000,
                  iconTheme: { primary: "#ef4444", secondary: "#fff" },
                },
                loading: {
                  iconTheme: { primary: "#3b82f6", secondary: "#fff" },
                },
              }}
            />
          </RainbowKitProvider>
        </QueryClientProvider>
      </WagmiProvider>
    </>
  );
}

export default MyApp;
