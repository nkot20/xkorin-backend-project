#!/bin/bash

# Script pour créer des devises dans la base de données
# Utilise le modèle Currency.js avec validation complète

echo "💰 CRÉATION DE DEVISES DANS LA BASE DE DONNÉES"
echo "=============================================="
echo ""

# Variables communes
BASE_URL="http://localhost:4005/xkorin/api/v1/back-office/currency"
COOKIE='Cookie: refreshToken=eyJhbGciOiJIUzUxMiIsInR5cCIgOiAiSldUIiwia2lkIiA6ICIyYzNhOTRjOC05MjU3LTQ1NGEtYWM1ZC01MTIzOTI4M2E1MzcifQ.eyJleHAiOjE3NTY5MDUzMjEsImlhdCI6MTc1NjkwMTcyMSwianRpIjoiZWQyNDMyNjQtN2QwOC00MmUzLWJiYTYtYTJjMjZjMGFmYmI2IiwiaXNzIjoiaHR0cDovLzE4NS45OC4xMzkuMjAyL2F1dGgvcmVhbG1zL3hrb3Jpbi1yZWFsbSIsImF1ZCI6Imh0dHA6Ly8xODUuOTguMTM5LjIwMi9hdXRoL3JlYWxtcy94a29yaW4tcmVhbG0iLCJzdWIiOiI3MDA3YWFiMy03OWRmLTQzNDctYmQ4MC1mZTM2MDcxZjBiZDMiLCJ0eXAiOiJSZWZyZXNoIiwiYXpwIjoieGtvcmluZ19BdXRoIiwic2lkIjoiZTk3ODI0NjQtMmY2Mi00MDlmLWFhN2QtZTZhYTY5ODVlOTViIiwic2NvcGUiOiJwcm9maWxlIGVtYWlsIGFjciByb2xlcyB3ZWItb3JpZ2lucyBiYXNpYyIsInJldXNlX2lkIjoiZjk5YWIzNTctYThhOS00NTJhLTljZDUtNTkxZWMyNWQ0OWZkIn0.YvT2t-zxnmK6Z_YMDMPnBRbiL8YZKxy8MQLOtk-KEP8vila4jOugfv9lIBYSEBgdtEc8ly0Mgbei1HYfWuWCng; accessToken=eyJhbGciOiJSUzI1NiIsInR5cCIgOiAiSldUIiwia2lkIiA6ICIxYXA4WFN1clFLZ0xWM3FvN184UC1zS0xQMTNTaVVUaXFSb1ZIQzZGT0lRIn0.eyJleHAiOjE3NTczMjM0ODcsImlhdCI6MTc1NzMxOTg4NywianRpIjoiYWY1ZjJmMDMtMTBiMy00MDE3LWIyNGUtMjFmMmY5MmYyZmMwIiwiaXNzIjoiaHR0cDovLzE4NS45OC4xMzkuMjAyL2F1dGgvcmVhbG1zL3hrb3Jpbi1yZWFsbSIsImF1ZCI6WyJyZWFsbS1tYW5hZ2VtZW50IiwiYnJva2VyIiwiYWNjb3VudCJdLCJzdWIiOiI3MDA3YWFiMy03OWRmLTQzNDctYmQ4MC1mZTM2MDcxZjBiZDMiLCJ0eXAiOiJCZWFyZXIiLCJhenAiOiJ4a29yaW5nX0F1dGgiLCJzaWQiOiJhZTZiNTQzYi0yYmMwLTQyNmUtOTAzZi1iZThmNDJkMGZjNzAiLCJhY3IiOiIxIiwiYWxsb3dlZC1vcmlnaW5zIjpbIi8qIl0sInJlYWxtX2FjY2VzcyI6eyJyb2xlcyI6WyJvZmZsaW5lX2FjY2VzcyIsImRlZmF1bHQtcm9sZXMteGtvcmluLXJlYWxtIiwidW1hX2F1dGhvcml6YXRpb24iXX0sInJlc291cmNlX2FjY2VzcyI6eyJyZWFsbS1tYW5hZ2VtZW50Ijp7InJvbGVzIjpbImltcGVyc29uYXRpb24iLCJjcmVhdGUtY2xpZW50Il19LCJ4a29yaW5nX0F1dGgiOnsicm9sZXMiOlsieGtvcmluZ19yb2xlIl19LCJicm9rZXIiOnsicm9sZXMiOlsicmVhZC10b2tlbiJdfSwiYWNjb3VudCI6eyJyb2xlcyI6WyJtYW5hZ2UtYWNjb3VudCIsInZpZXctYXBwbGljYXRpb25zIiwidmlldy1jb25zZW50Iiwidmlldy1ncm91cHMiLCJtYW5hZ2UtYWNjb3VudC1saW5rcyIsIm1hbmFnZS1jb25zZW50IiwiZGVsZXRlLWFjY291bnQiLCJ2aWV3LXByb2ZpbGUiXX19LCJzY29wZSI6InByb2ZpbGUgZW1haWwiLCJlbWFpbF92ZXJpZmllZCI6dHJ1ZSwibmFtZSI6IkVsb2hpbSIsInByZWZlcnJlZF91c2VybmFtZSI6Imp1bmlvcnRhZ25lMjAwMUBnbWFpbC5jb20iLCJnaXZlbl9uYW1lIjoiRWxvaGltIiwiZW1haWwiOiJqdW5pb3J0YWduZTIwMDFAZ21haWwuY29tIn0.b-ptedOAUrJ05eKFb4m5Prvy50uBohPPzpnUEiqMiif38NTZmB3dQA7YPJ1E0PGJt_p7Fr474uqn5yediQQcTvQdDo0p17pFORUUc5UWwbMzuXXwHEmdvF-p_UuEQkY6HVN25-kafnyn9xkSgqOge-q48iTB0MYQn5QbuGBKg7GeVv8us-hqc6oD4p80rM5WxyyeD0O74qEC--Q2TmwnVHmLlaPnR4t6noiDKxvb9wJ2-_lsi-ObpFsS-5koA-wuKFLg4MhKUd_28ciVDonHvp3XPXh-mkovQKuAwa_nj0603pxYADWN6bNrQ2QghMZrQeJsc07hX50hwl6-Nhw5tA; connect.sid=s%3AXKXgjhgxaCk4qd6w3r2tcOykhK8cUYzX.aBZ78%2BAZiGZzu8SfJyg222T9FxYdCugEc8eTv22hsbU'

echo "📋 1. FRANC CFA AFRIQUE CENTRALE (XAF)"
echo "====================================="
curl --location "${BASE_URL}" \
--header "${COOKIE}" \
--header 'Content-Type: application/json' \
--data '{
  "name": "Franc CFA Afrique Centrale",
  "isoCode": "XAF",
  "USD_value": 0.0016,
  "USD_vale_date": "2025-01-09T00:00:00.000Z"
}'

echo ""
echo ""

echo "📋 2. FRANC CFA AFRIQUE DE L'\''OUEST (XOF)"
echo "=========================================="
curl --location "${BASE_URL}" \
--header "${COOKIE}" \
--header 'Content-Type: application/json' \
--data '{
  "name": "Franc CFA Afrique de l'\''Ouest",
  "isoCode": "XOF",
  "USD_value": 0.0016,
  "USD_vale_date": "2025-01-09T00:00:00.000Z"
}'

echo ""
echo ""

echo "📋 3. EURO (EUR)"
echo "==============="
curl --location "${BASE_URL}" \
--header "${COOKIE}" \
--header 'Content-Type: application/json' \
--data '{
  "name": "Euro",
  "isoCode": "EUR",
  "USD_value": 1.05,
  "USD_vale_date": "2025-01-09T00:00:00.000Z"
}'

echo ""
echo ""

echo "📋 4. DOLLAR AMÉRICAIN (USD)"
echo "==========================="
curl --location "${BASE_URL}" \
--header "${COOKIE}" \
--header 'Content-Type: application/json' \
--data '{
  "name": "Dollar américain",
  "isoCode": "USD",
  "USD_value": 1.0,
  "USD_vale_date": "2025-01-09T00:00:00.000Z"
}'

echo ""
echo ""

echo "📋 5. LIVRE STERLING (GBP)"
echo "========================="
curl --location "${BASE_URL}" \
--header "${COOKIE}" \
--header 'Content-Type: application/json' \
--data '{
  "name": "Livre sterling",
  "isoCode": "GBP",
  "USD_value": 1.27,
  "USD_vale_date": "2025-01-09T00:00:00.000Z"
}'

echo ""
echo ""

echo "📋 6. FRANC SUISSE (CHF)"
echo "======================="
curl --location "${BASE_URL}" \
--header "${COOKIE}" \
--header 'Content-Type: application/json' \
--data '{
  "name": "Franc suisse",
  "isoCode": "CHF",
  "USD_value": 1.12,
  "USD_vale_date": "2025-01-09T00:00:00.000Z"
}'

echo ""
echo ""

echo "📋 7. YEN JAPONAIS (JPY)"
echo "======================="
curl --location "${BASE_URL}" \
--header "${COOKIE}" \
--header 'Content-Type: application/json' \
--data '{
  "name": "Yen japonais",
  "isoCode": "JPY",
  "USD_value": 0.0067,
  "USD_vale_date": "2025-01-09T00:00:00.000Z"
}'

echo ""
echo ""

echo "📋 8. DOLLAR CANADIEN (CAD)"
echo "=========================="
curl --location "${BASE_URL}" \
--header "${COOKIE}" \
--header 'Content-Type: application/json' \
--data '{
  "name": "Dollar canadien",
  "isoCode": "CAD",
  "USD_value": 0.74,
  "USD_vale_date": "2025-01-09T00:00:00.000Z"
}'

echo ""
echo ""

echo "📋 9. DOLLAR AUSTRALIEN (AUD)"
echo "============================"
curl --location "${BASE_URL}" \
--header "${COOKIE}" \
--header 'Content-Type: application/json' \
--data '{
  "name": "Dollar australien",
  "isoCode": "AUD",
  "USD_value": 0.68,
  "USD_vale_date": "2025-01-09T00:00:00.000Z"
}'

echo ""
echo ""

echo "📋 10. RAND SUD-AFRICAIN (ZAR)"
echo "============================="
curl --location "${BASE_URL}" \
--header "${COOKIE}" \
--header 'Content-Type: application/json' \
--data '{
  "name": "Rand sud-africain",
  "isoCode": "ZAR",
  "USD_value": 0.055,
  "USD_vale_date": "2025-01-09T00:00:00.000Z"
}'

echo ""
echo ""

echo "📋 11. NAIRA NIGÉRIAN (NGN)"
echo "=========================="
curl --location "${BASE_URL}" \
--header "${COOKIE}" \
--header 'Content-Type: application/json' \
--data '{
  "name": "Naira nigérian",
  "isoCode": "NGN",
  "USD_value": 0.0007,
  "USD_vale_date": "2025-01-09T00:00:00.000Z"
}'

echo ""
echo ""

echo "📋 12. DIRHAM MAROCAIN (MAD)"
echo "==========================="
curl --location "${BASE_URL}" \
--header "${COOKIE}" \
--header 'Content-Type: application/json' \
--data '{
  "name": "Dirham marocain",
  "isoCode": "MAD",
  "USD_value": 0.10,
  "USD_vale_date": "2025-01-09T00:00:00.000Z"
}'

echo ""
echo ""

echo "📋 13. LIVRE ÉGYPTIENNE (EGP)"
echo "============================"
curl --location "${BASE_URL}" \
--header "${COOKIE}" \
--header 'Content-Type: application/json' \
--data '{
  "name": "Livre égyptienne",
  "isoCode": "EGP",
  "USD_value": 0.032,
  "USD_vale_date": "2025-01-09T00:00:00.000Z"
}'

echo ""
echo ""

echo "📋 14. SHILLING KENYAN (KES)"
echo "==========================="
curl --location "${BASE_URL}" \
--header "${COOKIE}" \
--header 'Content-Type: application/json' \
--data '{
  "name": "Shilling kenyan",
  "isoCode": "KES",
  "USD_value": 0.0065,
  "USD_vale_date": "2025-01-09T00:00:00.000Z"
}'

echo ""
echo ""

echo "📋 15. CEDI GHANÉEN (GHS)"
echo "========================"
curl --location "${BASE_URL}" \
--header "${COOKIE}" \
--header 'Content-Type: application/json' \
--data '{
  "name": "Cedi ghanéen",
  "isoCode": "GHS",
  "USD_value": 0.083,
  "USD_vale_date": "2025-01-09T00:00:00.000Z"
}'

echo ""
echo ""

echo "🎉 CRÉATION DES DEVISES TERMINÉE!"
echo "================================="
echo ""
echo "📊 Pour consulter toutes les devises créées :"
echo "curl GET ${BASE_URL}"
echo ""
echo "🔍 Pour consulter une devise spécifique :"
echo "curl GET ${BASE_URL}/XAF"
echo ""
echo "✏️  Pour modifier une devise :"
echo "curl PUT ${BASE_URL}/XAF -d '{\"USD_value\": 0.0017}'"
echo ""
echo "🗑️  Pour supprimer une devise :"
echo "curl DELETE ${BASE_URL}/XAF"
echo ""
echo "💡 Les devises sont maintenant disponibles pour la création de programmes !"
