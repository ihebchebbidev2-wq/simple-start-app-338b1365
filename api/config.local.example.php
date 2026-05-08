<?php
/**
 * Local secrets — copy to config.local.php and fill values.
 * config.local.php is auto-loaded by config.php / flouci.php and is gitignored.
 *
 * After signing up at https://flouci.com/ → Developer → create an app, you get
 * a public token + secret. Use sandbox first, then switch to production.
 */

// Flouci credentials
define('FLOUCI_APP_PUBLIC_TOKEN', 'YOUR_PUBLIC_TOKEN_HERE');
define('FLOUCI_APP_SECRET',       'YOUR_APP_SECRET_HERE');
define('FLOUCI_ENV',              'sandbox'); // 'sandbox' or 'production'

// Where Flouci should send the customer back to after payment
// (your deployed front-end). Order number is appended to the URL.
define('FLOUCI_RETURN_URL', 'https://hamaelectrosat.lovable.app/order-confirmation');

// Webhook your backend exposes for server-to-server payment confirmation.
define('FLOUCI_WEBHOOK_URL', 'https://luccibyey.com.tn/hama/api/flouci.php?action=verify');
