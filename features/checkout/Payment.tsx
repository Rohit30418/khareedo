"use client";
import React, { useEffect, useState } from "react";
import { toast } from "@/lib/toast";

import { readGuestCart } from "@/lib/guest-cart";
import { displayPrice } from "@/utils/catalog";
import Link from "next/link";

const Payment = () => {
  const [selectedMethod, setSelectedMethod] = useState("");

  // Modal & payment state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentResult, setPaymentResult] = useState<string | null>(null); // Preview only
  const [totalprice, setTotalprice] = useState(0);
  useEffect(() => { setTotalprice(readGuestCart().reduce((total, item) => total + displayPrice(item) * item.quantity, 0)); }, []);

  // Card form state
  const [cardData, setCardData] = useState({
    cardNumber: "",
    expiry: "",
    cvv: "",
    name: "",
  });

  const handlePayment = () => {
    if (!selectedMethod) { toast.info("Please select a payment method."); return; }
    if (selectedMethod === "Cash on Delivery") { toast.info("Order submission will be connected in the backend phase."); return; }
    setIsModalOpen(true);
  };

  const handleRadio = (method: string) => {
    setSelectedMethod(method);
    setPaymentResult(null);
    setIsProcessing(false);
    setCardData({
      cardNumber: "",
      expiry: "",
      cvv: "",
      name: "",
    });
  };

  const handleCardInput = (_event: React.ChangeEvent<HTMLInputElement>) => {};
  const simulatePayment = () => { toast.info("Preview only. Payment submission is disabled."); };

  return (
    <div className="kh-checkout kh-page min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col items-center py-12 px-4 sm:px-6 lg:px-8">
      
      <div className="kh-demo-warning" role="note">
        <strong>Frontend preview — payment submission disabled.</strong> No payment or order will be submitted.
        Do not enter a real card number or CVV. Cash on delivery is also a demo order workflow.
      </div>
      <Link className="kh-pill kh-pill-outline mb-5" href="/cart">Back to shopping bag</Link>
      {/* Main Payment Card */}
      <div className="kh-checkout-panel max-w-lg w-full bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden border border-gray-100 dark:border-gray-700">
        
        {/* Header */}
        <div className="kh-payment-heading bg-gradient-to-r from-gray-900 to-gray-800 dark:from-gray-700 dark:to-gray-600 p-6 text-center">
          <h2 className="text-2xl font-bold text-white">Demo checkout</h2>
          <p className="text-gray-300 mt-1">Total Amount Payable</p>
          <p className="text-3xl font-extrabold text-white mt-2">₹ {totalprice}</p>
        </div>

        <div className="p-8 space-y-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Select Payment Method
          </h3>

          <div className="space-y-3">
            {/* Cash On Delivery Option */}
            <div
              onClick={() => handleRadio("Cash on Delivery")}
              className={`relative flex items-center p-4 cursor-pointer rounded-xl border-2 transition-all duration-200 ${
                selectedMethod === "Cash on Delivery"
                  ? "border-green-500 bg-green-50 dark:bg-green-900/20 dark:border-green-500"
                  : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
              }`}
            >
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center text-green-600 dark:text-green-400">
                <i className="fas fa-money-bill-wave text-lg"></i>
              </div>
              <div className="ml-4">
                <span className="block text-base font-medium text-gray-900 dark:text-white">
                  Cash on Delivery
                </span>
                <span className="block text-sm text-gray-500 dark:text-gray-400">Pay when you receive</span>
              </div>
              {selectedMethod === "Cash on Delivery" && (
                <div className="absolute right-4 text-green-500">
                  <i className="fas fa-check-circle text-xl"></i>
                </div>
              )}
            </div>

            {/* Card Option */}
            <div
              onClick={() => handleRadio("Credit/Debit Card")}
              className={`relative flex items-center p-4 cursor-pointer rounded-xl border-2 transition-all duration-200 ${
                selectedMethod === "Credit/Debit Card"
                  ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-500"
                  : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
              }`}
            >
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-600 dark:text-blue-400">
                <i className="fas fa-credit-card text-lg"></i>
              </div>
              <div className="ml-4">
                <span className="block text-base font-medium text-gray-900 dark:text-white">
                  Credit / Debit Card
                </span>
                <span className="block text-sm text-gray-500 dark:text-gray-400">Visa, Mastercard, RuPay</span>
              </div>
              {selectedMethod === "Credit/Debit Card" && (
                <div className="absolute right-4 text-blue-500">
                  <i className="fas fa-check-circle text-xl"></i>
                </div>
              )}
            </div>

            {/* UPI Option */}
            <div
              onClick={() => handleRadio("UPI / Wallet")}
              className={`relative flex items-center p-4 cursor-pointer rounded-xl border-2 transition-all duration-200 ${
                selectedMethod === "UPI / Wallet"
                  ? "border-purple-500 bg-purple-50 dark:bg-purple-900/20 dark:border-purple-500"
                  : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
              }`}
            >
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900 flex items-center justify-center text-purple-600 dark:text-purple-400">
                <i className="fas fa-mobile-alt text-lg"></i>
              </div>
              <div className="ml-4">
                <span className="block text-base font-medium text-gray-900 dark:text-white">
                  UPI / Wallet
                </span>
                <span className="block text-sm text-gray-500 dark:text-gray-400">Google Pay, PhonePe, Paytm</span>
              </div>
              {selectedMethod === "UPI / Wallet" && (
                <div className="absolute right-4 text-purple-500">
                  <i className="fas fa-check-circle text-xl"></i>
                </div>
              )}
            </div>
          </div>

          <button
            onClick={handlePayment}
            className="w-full mt-6 bg-gray-900 dark:bg-brandOrange text-white py-4 text-lg font-bold rounded-xl hover:bg-gray-800 dark:hover:bg-orange-600 transition-all shadow-lg active:scale-95"
          >
            {selectedMethod === "Cash on Delivery" ? "Preview Order" : "Preview Payment"}
          </button>
        </div>
      </div>

      {/* Payment Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-fade-in-up">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center p-4 border-b dark:border-gray-700">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                 {selectedMethod === "Credit/Debit Card" ? "Card Details" : "Complete Payment"}
              </h3>
              <button
                onClick={() => {
                  if (!isProcessing) {
                    setIsModalOpen(false);
                    setPaymentResult(null);
                  }
                }}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition"
              >
                <i className="fas fa-times text-xl"></i>
              </button>
            </div>

            <div className="p-6">
              {!paymentResult && (
                <>
                  <p className="text-gray-600 dark:text-gray-300 mb-6 text-sm">
                    Amount to pay: <span className="font-bold text-gray-900 dark:text-white">₹{totalprice}</span> via {selectedMethod}.
                  </p>

                  {selectedMethod === "Credit/Debit Card" ? (
                    <form
                      className="space-y-4"
                      onSubmit={(e) => {
                        e.preventDefault();
                        simulatePayment();
                      }}
                    >
                      <div>
                         <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Card Number</label>
                         <div className="relative">
                            <i className="fas fa-credit-card absolute left-3 top-3.5 text-gray-400"></i>
                            <input disabled
                              name="cardNumber"
                              type="text"
                              maxLength={16}
                              placeholder="0000 0000 0000 0000"
                              value={cardData.cardNumber}
                              onChange={handleCardInput}
                              className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition"
                              required
                            />
                         </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                             <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Expiry</label>
                             <input disabled
                                name="expiry"
                                type="text"
                                maxLength={5}
                                placeholder="MM/YY"
                                value={cardData.expiry}
                                onChange={handleCardInput}
                                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition text-center"
                                required
                              />
                        </div>
                        <div>
                             <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">CVV</label>
                             <input disabled
                                name="cvv"
                                type="password"
                                maxLength={3}
                                placeholder="123"
                                value={cardData.cvv}
                                onChange={handleCardInput}
                                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition text-center"
                                required
                              />
                        </div>
                      </div>

                      <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Card Holder Name</label>
                          <input disabled
                            name="name"
                            type="text"
                            placeholder="John Doe"
                            value={cardData.name}
                            onChange={handleCardInput}
                            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition"
                            required
                          />
                      </div>

                      <button
                        type="submit"
                        disabled={isProcessing}
                        className="w-full mt-2 bg-green-500 text-white py-3 rounded-xl font-semibold hover:bg-[#be80f4] transition disabled:opacity-70 flex justify-center items-center"
                      >
                        {isProcessing ? (
                            <>
                                <i className="fas fa-spinner fa-spin mr-2"></i> Processing...
                            </>
                        ) : (
                            `Pay ₹${totalprice}`
                        )}
                      </button>
                    </form>
                  ) : (
                    <div className="text-center py-4">
                        <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4 text-purple-600">
                             <i className="fas fa-wallet text-2xl"></i>
                        </div>
                        <p className="text-sm text-gray-500 mb-6">Click the button below to simulate a successful payment transaction.</p>
                        <button
                            onClick={simulatePayment}
                            disabled={isProcessing}
                            className="w-full bg-green-500 text-white py-3 rounded-xl font-semibold hover:bg-[#be80f4] transition disabled:opacity-70 flex justify-center items-center"
                        >
                            {isProcessing ? (
                                <>
                                    <i className="fas fa-spinner fa-spin mr-2"></i> Processing...
                                </>
                            ) : (
                                ` Pay ₹${totalprice}`
                            )}
                        </button>
                    </div>
                  )}
                </>
              )}

              {/* SUCCESS STATE */}
              {paymentResult === "success" && (
                <div className="text-center py-8 animate-fade-in">
                  <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="fas fa-check text-4xl text-green-500"></i>
                  </div>
                  <h4 className="text-xl font-bold text-gray-900 dark:text-white">Payment Successful!</h4>
                  <p className="text-gray-500 mt-2">Redirecting you to home...</p>
                </div>
              )}

              {/* FAILURE STATE */}
              {paymentResult === "failure" && (
                <div className="text-center py-8 animate-fade-in">
                   <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="fas fa-times text-4xl text-red-500"></i>
                  </div>
                  <h4 className="text-xl font-bold text-gray-900 dark:text-white">Payment Failed</h4>
                  <p className="text-gray-500 mt-2 mb-6">Something went wrong with the transaction.</p>
                  <button 
                    onClick={() => setPaymentResult(null)}
                    className="px-6 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800"
                  >
                    Try Again
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Payment;