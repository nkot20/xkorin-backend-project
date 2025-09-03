#!/usr/bin/env node

/**
 * Script to configure Keycloak client for 2 weeks refresh token lifetime
 * Run with: node scripts/configure-keycloak-refresh-token.js
 */

require('dotenv').config();
const KeycloakService = require('../services/keycloakService');
const logger = require('../logger');

async function configureKeycloakRefreshToken() {
  try {
    console.log('🔧 Configuring Keycloak client for 2 weeks refresh token lifetime...');
    
    await KeycloakService.configureClientRefreshTokenLifetime();
    
    console.log('✅ Keycloak client successfully configured for 2 weeks refresh token lifetime');
    console.log('📋 Configuration applied:');
    console.log('   - Access token lifetime: 1 hour');
    console.log('   - Refresh token lifetime: 2 weeks (1,209,600 seconds)');
    console.log('   - Session timeout: 2 weeks');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Failed to configure Keycloak client:', error.message);
    logger.error('Keycloak configuration error:', error);
    process.exit(1);
  }
}

// Run the configuration
configureKeycloakRefreshToken();