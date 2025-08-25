"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCallback, useEffect, useState } from "react";
import {
  Connection,
  PublicKey,
  SystemProgram,
  Transaction,
  LAMPORTS_PER_SOL,
} from "@solana/web3.js";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { fetchSolPrice, isValidSolanaAddress } from "@/lib/utils";

export default function Transfer() {
  const [amount, setAmount] = useState("");
  const [toAddress, setToAddress] = useState("");
  const [showUsdValue, setShowUsdValue] = useState(false);

  // Wallet state
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [balance, setBalance] = useState<number | null>(null);
  const [manuallyDisconnected, setManuallyDisconnected] = useState(false);

  // Transaction state
  const [loading, setLoading] = useState(false);
  const [txHash, setTxHash] = useState<string | null>(null);

  const [errors, setErrors] = useState<{
    amount?: string;
    toAddress?: string;
    wallet?: string;
  }>({});

  const [solPrice, setSolPrice] = useState<number | null>(null);
  const [priceLoading, setPriceLoading] = useState(false);

  const connection = new Connection(
    "https://devnet.helius-rpc.com/?api-key=0f803376-0189-4d72-95f6-a5f41cef157d",
    "confirmed"
  );

  const connectWallet = useCallback(async () => {
    try {
      const { solana } = window as any;

      if (!solana?.isPhantom) {
        toast.error(
          "Phantom wallet not found. Please install Phantom extension."
        );
        return;
      }

      const response = await solana.connect();
      const publicKey = response.publicKey.toString();

      setWalletConnected(true);
      setWalletAddress(publicKey);
      setManuallyDisconnected(false); // Reset manual disconnect flag

      // Fetch balance
      const balance = await connection.getBalance(new PublicKey(publicKey));
      setBalance(balance / LAMPORTS_PER_SOL);

      toast.success("Wallet connected successfully!");
    } catch (error) {
      console.error("Failed to connect wallet:", error);
      toast.error("Failed to connect wallet. Please try again.");
    }
  }, [connection]);

  const disconnectWallet = useCallback(async () => {
    try {
      // Mark as manually disconnected FIRST
      setManuallyDisconnected(true);

      // Force clear all state first (immediate UI update)
      setWalletConnected(false);
      setWalletAddress(null);
      setBalance(null);
      setTxHash(null);
      setAmount("");
      setToAddress("");
      setErrors({});

      const { solana } = window as any;
      if (solana) {
        await solana.disconnect();
      }

      toast.success("Wallet disconnected");
    } catch (error) {
      console.error("Failed to disconnect wallet:", error);
      // Keep state cleared even if disconnect fails
      setWalletConnected(false);
      setWalletAddress(null);
      setBalance(null);
      setTxHash(null);
      setAmount("");
      setToAddress("");
      setErrors({});
      toast.success("Wallet disconnected");
    }
  }, []);

  const validateForm = (): boolean => {
    const newErrors: typeof errors = {};

    // Validate amount
    if (!amount || amount.trim() === "") {
      newErrors.amount = "Amount is required";
    } else if (isNaN(Number(amount)) || Number(amount) <= 0) {
      newErrors.amount = "Amount must be a positive number";
    } else if (balance && Number(amount) > balance) {
      newErrors.amount = "Insufficient balance";
    }

    // Validate to address
    if (!toAddress || toAddress.trim() === "") {
      newErrors.toAddress = "Recipient address is required";
    } else if (!isValidSolanaAddress(toAddress)) {
      newErrors.toAddress = "Invalid Solana address";
    } else if (toAddress === walletAddress) {
      newErrors.toAddress = "Cannot send to your own address";
    }

    // Validate wallet connection
    if (!walletConnected) {
      newErrors.wallet = "Please connect your wallet first";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Send SOL transaction
  const sendSOL = useCallback(async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setTxHash(null);

    try {
      const { solana } = window as any;

      if (!solana?.isPhantom) {
        throw new Error("Phantom wallet not found");
      }

      // Create transaction
      const fromPubkey = new PublicKey(walletAddress!);
      const toPubkey = new PublicKey(toAddress);
      const lamports = Number(amount) * LAMPORTS_PER_SOL;

      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey,
          toPubkey,
          lamports,
        })
      );

      // Get recent blockhash
      const { blockhash } = await connection.getLatestBlockhash();
      transaction.recentBlockhash = blockhash;
      transaction.feePayer = fromPubkey;

      // Sign and send transaction
      const signedTransaction = await solana.signTransaction(transaction);
      const signature = await connection.sendRawTransaction(
        signedTransaction.serialize()
      );

      // Confirm transaction
      await connection.confirmTransaction(signature, "confirmed");

      setTxHash(signature);
      toast.success("Transaction sent successfully!");

      // Refresh balance
      const newBalance = await connection.getBalance(fromPubkey);
      setBalance(newBalance / LAMPORTS_PER_SOL);

      // Clear form
      setAmount("");
      setToAddress("");
    } catch (error: any) {
      console.error("Transaction failed:", error);
      toast.error(error.message || "Transaction failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [
    amount,
    toAddress,
    walletAddress,
    walletConnected,
    connection,
    validateForm,
  ]);

  useEffect(() => {
    (async () => {
      const price = await fetchSolPrice();
      setSolPrice(price);
    })();
  }, []);

  useEffect(() => {
    const { solana } = window as any;
    if (solana?.isPhantom) {
      // Only auto-connect if user hasn't manually disconnected
      if (!manuallyDisconnected) {
        solana
          .connect({ onlyIfTrusted: true })
          .then((response: any) => {
            if (response.publicKey) {
              const publicKey = response.publicKey.toString();
              setWalletConnected(true);
              setWalletAddress(publicKey);

              // Fetch balance
              connection
                .getBalance(new PublicKey(publicKey))
                .then((balance) => {
                  setBalance(balance / LAMPORTS_PER_SOL);
                });
            }
          })
          .catch(() => {
            // User hasn't connected before or rejected
            setWalletConnected(false);
            setWalletAddress(null);
            setBalance(null);
          });
      }

      // Listen for account changes (when user manually disconnects from Phantom)
      const handleAccountChange = (publicKey: any) => {
        if (!publicKey) {
          // User disconnected from Phantom directly
          setManuallyDisconnected(true);
          setWalletConnected(false);
          setWalletAddress(null);
          setBalance(null);
          setTxHash(null);
          setAmount("");
          setToAddress("");
          setErrors({});
        } else {
          // User switched accounts
          const newAddress = publicKey.toString();
          setWalletAddress(newAddress);
          connection.getBalance(publicKey).then((balance) => {
            setBalance(balance / LAMPORTS_PER_SOL);
          });
        }
      };

      solana.on("accountChanged", handleAccountChange);

      // Cleanup listener on unmount
      return () => {
        if (solana.removeListener) {
          solana.removeListener("accountChanged", handleAccountChange);
        }
      };
    }
  }, [connection, manuallyDisconnected]);

  const usdValue =
    solPrice && amount ? (Number(amount) * solPrice).toFixed(2) : null;

  return (
    <div className="w-full min-h-screen px-20">
      <div className="flex w-full flex-row items-center justify-between">
        <div className="w-full">
          <h1 className="text-7xl font-bold">Transfer</h1>
          <p className="text-3xl mt-4">
            Send SOL to any Solana address using your Phantom wallet
          </p>
        </div>
      </div>
      <div className="w-full mt-30">
        <div className="mx-auto w-6xl h-auto px-8 py-10 border border-white/10 rounded-lg bg-white/5 backdrop-blur-3xl flex flex-col gap-6">
          <div className="flex flex-col gap-8">
            <div className="flex items-center justify-between">
              <h3 className="text-5xl font-semibold">Wallet</h3>
              {walletConnected ? (
                <Button variant={"destructive"} onClick={disconnectWallet}>
                  Disconnect
                </Button>
              ) : (
                <Button onClick={connectWallet}>Connect Phantom</Button>
              )}
            </div>

            {walletConnected && walletAddress ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-lg">Address:</span>
                  <code className="text-base bg-primary px-2 py-1 rounded border font-mono">
                    {`${walletAddress.slice(0, 8)}...${walletAddress.slice(
                      -8
                    )}`}
                  </code>
                </div>
                {balance !== null && (
                  <div className="flex items-center justify-between">
                    <span className="text-lg">Balance:</span>
                    <span className="text-base font-medium">
                      {balance.toFixed(4)} SOL
                      {solPrice && (
                        <span className="ml-1">
                          (${(balance * solPrice).toFixed(2)})
                        </span>
                      )}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm">
                Connect your Phantom wallet to get started
              </p>
            )}

            {errors.wallet && (
              <p className="text-sm text-red-600 mt-2">{errors.wallet}</p>
            )}
          </div>

          <div className="w-full h-[.5px] bg-white/50"></div>

          <div className="flex flex-col gap-3">
            <Label htmlFor="amount" className="text-lg font-medium">
              Amount (in SOL)
            </Label>
            <Input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              type="number"
              placeholder="0.00"
              step="0.0001"
              min="0"
              className={`${errors.amount ? "border-red-300" : ""}`}
            />
            <div className="flex items-center justify-between mt-2">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="showUsd"
                  checked={showUsdValue}
                  onChange={(e) => setShowUsdValue(e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="showUsd" className="ml-2 text-sm">
                  Show USD value
                </label>
              </div>
            </div>
            {showUsdValue && usdValue && !priceLoading && (
              <span className="text-sm">≈ ${usdValue} USD</span>
            )}
            {showUsdValue && priceLoading && (
              <span className="text-sm">Loading price...</span>
            )}

            {errors.amount && (
              <p className="text-sm text-red-600 mt-1">{errors.amount}</p>
            )}
          </div>

          <div className="flex flex-col gap-3">
            <Label className="text-lg font-medium">Recipient Address</Label>
            <Input
              type="text"
              placeholder="Enter recipient address"
              value={toAddress}
              onChange={(e) => setToAddress(e.target.value.trim())}
              className={`${errors.toAddress ? "border-red-300" : ""}`}
            />
            {errors.toAddress && (
              <p className="text-sm text-red-600 mt-1">{errors.toAddress}</p>
            )}
          </div>

          <Button
            onClick={sendSOL}
            disabled={loading || !walletConnected}
            className="w-full"
          >
            {loading ? "Sending Transaction..." : "Send SOL"}
          </Button>

          {txHash && (
            <div className="p-4 bg-green-800 border border-green-200 rounded-md">
              <div className="flex items-center">
                <div className="text-white mr-3">✓</div>
                <div className="flex-1">
                  <h4 className="text-sm font-medium text-white">
                    Transaction Successful!
                  </h4>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
