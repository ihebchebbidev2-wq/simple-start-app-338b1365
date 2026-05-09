-- Add payment_proof_url column to orders so customers can upload a virement screenshot.
ALTER TABLE hamasat_orders
  ADD COLUMN payment_proof_url TEXT NULL AFTER total;