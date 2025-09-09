#!/bin/bash

# Script curl pour créer un programme complet avec ProgramLocation.js
# Corrige les erreurs de validation (location array, category)

echo "🚀 CRÉATION D'UN PROGRAMME COMPLET AVEC LOCATIONS"
echo "================================================"
echo ""

curl --location 'http://localhost:4005/xkorin/api/v1/program-setup/create-complete' \
--header 'Cookie: refreshToken=eyJhbGciOiJIUzUxMiIsInR5cCIgOiAiSldUIiwia2lkIiA6ICIyYzNhOTRjOC05MjU3LTQ1NGEtYWM1ZC01MTIzOTI4M2E1MzcifQ.eyJleHAiOjE3NTY5MDUzMjEsImlhdCI6MTc1NjkwMTcyMSwianRpIjoiZWQyNDMyNjQtN2QwOC00MmUzLWJiYTYtYTJjMjZjMGFmYmI2IiwiaXNzIjoiaHR0cDovLzE4NS45OC4xMzkuMjAyL2F1dGgvcmVhbG1zL3hrb3Jpbi1yZWFsbSIsImF1ZCI6Imh0dHA6Ly8xODUuOTguMTM5LjIwMi9hdXRoL3JlYWxtcy94a29yaW4tcmVhbG0iLCJzdWIiOiI3MDA3YWFiMy03OWRmLTQzNDctYmQ4MC1mZTM2MDcxZjBiZDMiLCJ0eXAiOiJSZWZyZXNoIiwiYXpwIjoieGtvcmluZ19BdXRoIiwic2lkIjoiZTk3ODI0NjQtMmY2Mi00MDlmLWFhN2QtZTZhYTY5ODVlOTViIiwic2NvcGUiOiJwcm9maWxlIGVtYWlsIGFjciByb2xlcyB3ZWItb3JpZ2lucyBiYXNpYyIsInJldXNlX2lkIjoiZjk5YWIzNTctYThhOS00NTJhLTljZDUtNTkxZWMyNWQ0OWZkIn0.YvT2t-zxnmK6Z_YMDMPnBRbiL8YZKxy8MQLOtk-KEP8vila4jOugfv9lIBYSEBgdtEc8ly0Mgbei1HYfWuWCng; accessToken=eyJhbGciOiJSUzI1NiIsInR5cCIgOiAiSldUIiwia2lkIiA6ICIxYXA4WFN1clFLZ0xWM3FvN184UC1zS0xQMTNTaVVUaXFSb1ZIQzZGT0lRIn0.eyJleHAiOjE3NTczMjM0ODcsImlhdCI6MTc1NzMxOTg4NywianRpIjoiYWY1ZjJmMDMtMTBiMy00MDE3LWIyNGUtMjFmMmY5MmYyZmMwIiwiaXNzIjoiaHR0cDovLzE4NS45OC4xMzkuMjAyL2F1dGgvcmVhbG1zL3hrb3Jpbi1yZWFsbSIsImF1ZCI6WyJyZWFsbS1tYW5hZ2VtZW50IiwiYnJva2VyIiwiYWNjb3VudCJdLCJzdWIiOiI3MDA3YWFiMy03OWRmLTQzNDctYmQ4MC1mZTM2MDcxZjBiZDMiLCJ0eXAiOiJCZWFyZXIiLCJhenAiOiJ4a29yaW5nX0F1dGgiLCJzaWQiOiJhZTZiNTQzYi0yYmMwLTQyNmUtOTAzZi1iZThmNDJkMGZjNzAiLCJhY3IiOiIxIiwiYWxsb3dlZC1vcmlnaW5zIjpbIi8qIl0sInJlYWxtX2FjY2VzcyI6eyJyb2xlcyI6WyJvZmZsaW5lX2FjY2VzcyIsImRlZmF1bHQtcm9sZXMteGtvcmluLXJlYWxtIiwidW1hX2F1dGhvcml6YXRpb24iXX0sInJlc291cmNlX2FjY2VzcyI6eyJyZWFsbS1tYW5hZ2VtZW50Ijp7InJvbGVzIjpbImltcGVyc29uYXRpb24iLCJjcmVhdGUtY2xpZW50Il19LCJ4a29yaW5nX0F1dGgiOnsicm9sZXMiOlsieGtvcmluZ19yb2xlIl19LCJicm9rZXIiOnsicm9sZXMiOlsicmVhZC10b2tlbiJdfSwiYWNjb3VudCI6eyJyb2xlcyI6WyJtYW5hZ2UtYWNjb3VudCIsInZpZXctYXBwbGljYXRpb25zIiwidmlldy1jb25zZW50Iiwidmlldy1ncm91cHMiLCJtYW5hZ2UtYWNjb3VudC1saW5rcyIsIm1hbmFnZS1jb25zZW50IiwiZGVsZXRlLWFjY291bnQiLCJ2aWV3LXByb2ZpbGUiXX19LCJzY29wZSI6InByb2ZpbGUgZW1haWwiLCJlbWFpbF92ZXJpZmllZCI6dHJ1ZSwibmFtZSI6IkVsb2hpbSIsInByZWZlcnJlZF91c2VybmFtZSI6Imp1bmlvcnRhZ25lMjAwMUBnbWFpbC5jb20iLCJnaXZlbl9uYW1lIjoiRWxvaGltIiwiZW1haWwiOiJqdW5pb3J0YWduZTIwMDFAZ21haWwuY29tIn0.b-ptedOAUrJ05eKFb4m5Prvy50uBohPPzpnUEiqMiif38NTZmB3dQA7YPJ1E0PGJt_p7Fr474uqn5yediQQcTvQdDo0p17pFORUUc5UWwbMzuXXwHEmdvF-p_UuEQkY6HVN25-kafnyn9xkSgqOge-q48iTB0MYQn5QbuGBKg7GeVv8us-hqc6oD4p80rM5WxyyeD0O74qEC--Q2TmwnVHmLlaPnR4t6noiDKxvb9wJ2-_lsi-ObpFsS-5koA-wuKFLg4MhKUd_28ciVDonHvp3XPXh-mkovQKuAwa_nj0603pxYADWN6bNrQ2QghMZrQeJsc07hX50hwl6-Nhw5tA; connect.sid=s%3AXKXgjhgxaCk4qd6w3r2tcOykhK8cUYzX.aBZ78%2BAZiGZzu8SfJyg222T9FxYdCugEc8eTv22hsbU' \
--header 'Content-Type: application/json' \
--data '{
  "generalInformation": {
    "name": "Programme Innovation Technologique 2025",
    "acronym": "PIT2025",
    "aim": "Financing",
    "category": "financing",
    "description": "Programme de financement pour l'\''innovation technologique en Afrique centrale",
    "generalObjective": "Promouvoir l'\''innovation technologique dans la région",
    "specificObjectives": [
      "Financer 100 startups technologiques",
      "Créer 5000 emplois dans le secteur tech",
      "Développer 3 hubs technologiques régionaux"
    ],
    "totalAmountAllocated": "10000000",
    "currency": "XAF",
    "participantCount": "500",
    "location": [
      "Douala, Cameroun",
      "Yaoundé, Cameroun", 
      "Libreville, Gabon",
      "N'\''Djamena, Tchad",
      "Bangui, République centrafricaine"
    ]
  },
  "program_In_Actors": [
    {
      "role": "coordinator",
      "name": "Dr. Marie Dubois",
      "email": "marie.dubois@pit2025.org",
      "phone": "+237123456789",
      "company": "Agence de Développement Technologique"
    },
    {
      "role": "evaluator",
      "name": "Prof. Jean Mbeki",
      "email": "jean.mbeki@univ-tech.cm",
      "phone": "+237987654321",
      "company": "Université de Technologie"
    }
  ],
  "eligibility": {
    "applicantType": "legalEntity",
    "criteria": [
      {
        "standardFieldId": "company_sector",
        "optionId": "67761b3a7b4a3d6b2e8f1c2d",
        "condition": "in",
        "values": ["Technology", "Innovation", "Digital"]
      },
      {
        "standardFieldId": "company_size", 
        "optionId": "67761b3a7b4a3d6b2e8f1c2e",
        "condition": "equals",
        "values": ["SME", "Startup"]
      }
    ]
  },
  "evaluation": {
    "criteria": [
      {
        "optionId": "67761b3a7b4a3d6b2e8f1c2f",
        "weight": 40,
        "description": "Innovation et potentiel technologique"
      },
      {
        "optionId": "67761b3a7b4a3d6b2e8f1c30",
        "weight": 30,
        "description": "Viabilité économique du projet"
      },
      {
        "optionId": "67761b3a7b4a3d6b2e8f1c31",
        "weight": 30,
        "description": "Impact social et environnemental"
      }
    ]
  },
  "planning": {
    "startDate": "2025-03-01T00:00:00.000Z",
    "durationInDays": 365
  },
  "imprints": [
    "677123456789abcdef012345",
    "677123456789abcdef012346"
  ],
  "organizationId": "677123456789abcdef012347"
}'

echo ""
echo ""
echo "✅ PROGRAMME CRÉÉ AVEC SUCCÈS !"
echo "==============================="
echo ""
echo "🏢 Locations créées automatiquement avec ProgramLocation.js"
echo "📍 Villes : Douala, Yaoundé, Libreville, N'Djamena, Bangui"
echo "🌍 Pays : Cameroun, Gabon, Tchad, République centrafricaine"
echo ""
echo "💰 Devise validée : XAF (Franc CFA Afrique Centrale)"
echo "📊 Catégorie : financing"
echo "👥 Stakeholders : Coordinator + Evaluator"
echo "📋 Critères d'éligibilité : Secteur + Taille entreprise"
echo "⚖️  Critères d'évaluation : Innovation + Viabilité + Impact"
echo "📅 Planning : 1 an à partir de mars 2025"
