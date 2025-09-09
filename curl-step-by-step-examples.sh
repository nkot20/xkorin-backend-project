#!/bin/bash

# Processus étape par étape pour créer un programme
# Suivant l'interface utilisateur montrée dans les images

echo "🚀 PROCESSUS DE CRÉATION DE PROGRAMME ÉTAPE PAR ÉTAPE"
echo "=================================================="

# Variables communes
BASE_URL="http://localhost:4005/xkorin/api/v1/front-office/program-setup"
COOKIE='Cookie: refreshToken=eyJhbGciOiJIUzUxMiIsInR5cCIgOiAiSldUIiwia2lkIiA6ICIyYzNhOTRjOC05MjU3LTQ1NGEtYWM1ZC01MTIzOTI4M2E1MzcifQ.eyJleHAiOjE3NTY5MDUzMjEsImlhdCI6MTc1NjkwMTcyMSwianRpIjoiZWQyNDMyNjQtN2QwOC00MmUzLWJiYTYtYTJjMjZjMGFmYmI2IiwiaXNzIjoiaHR0cDovLzE4NS45OC4xMzkuMjAyL2F1dGgvcmVhbG1zL3hrb3Jpbi1yZWFsbSIsImF1ZCI6Imh0dHA6Ly8xODUuOTguMTM5LjIwMi9hdXRoL3JlYWxtcy94a29yaW4tcmVhbG0iLCJzdWIiOiI3MDA3YWFiMy03OWRmLTQzNDctYmQ4MC1mZTM2MDcxZjBiZDMiLCJ0eXAiOiJSZWZyZXNoIiwiYXpwIjoieGtvcmluZ19BdXRoIiwic2lkIjoiZTk3ODI0NjQtMmY2Mi00MDlmLWFhN2QtZTZhYTY5ODVlOTViIiwic2NvcGUiOiJwcm9maWxlIGVtYWlsIGFjciByb2xlcyB3ZWItb3JpZ2lucyBiYXNpYyIsInJldXNlX2lkIjoiZjk5YWIzNTctYThhOS00NTJhLTljZDUtNTkxZWMyNWQ0OWZkIn0.YvT2t-zxnmK6Z_YMDMPnBRbiL8YZKxy8MQLOtk-KEP8vila4jOugfv9lIBYSEBgdtEc8ly0Mgbei1HYfWuWCng; accessToken=eyJhbGciOiJSUzI1NiIsInR5cCIgOiAiSldUIiwia2lkIiA6ICIxYXA4WFN1clFLZ0xWM3FvN184UC1zS0xQMTNTaVVUaXFSb1ZIQzZGT0lRIn0.eyJleHAiOjE3NTczMjM0ODcsImlhdCI6MTc1NzMxOTg4NywianRpIjoiYWY1ZjJmMDMtMTBiMy00MDE3LWIyNGUtMjFmMmY5MmYyZmMwIiwiaXNzIjoiaHR0cDovLzE4NS45OC4xMzkuMjAyL2F1dGgvcmVhbG1zL3hrb3Jpbi1yZWFsbSIsImF1ZCI6WyJyZWFsbS1tYW5hZ2VtZW50IiwiYnJva2VyIiwiYWNjb3VudCJdLCJzdWIiOiI3MDA3YWFiMy03OWRmLTQzNDctYmQ4MC1mZTM2MDcxZjBiZDMiLCJ0eXAiOiJCZWFyZXIiLCJhenAiOiJ4a29yaW5nX0F1dGgiLCJzaWQiOiJhZTZiNTQzYi0yYmMwLTQyNmUtOTAzZi1iZThmNDJkMGZjNzAiLCJhY3IiOiIxIiwiYWxsb3dlZC1vcmlnaW5zIjpbIi8qIl0sInJlYWxtX2FjY2VzcyI6eyJyb2xlcyI6WyJvZmZsaW5lX2FjY2VzcyIsImRlZmF1bHQtcm9sZXMteGtvcmluLXJlYWxtIiwidW1hX2F1dGhvcml6YXRpb24iXX0sInJlc291cmNlX2FjY2VzcyI6eyJyZWFsbS1tYW5hZ2VtZW50Ijp7InJvbGVzIjpbImltcGVyc29uYXRpb24iLCJjcmVhdGUtY2xpZW50Il19LCJ4a29yaW5nX0F1dGgiOnsicm9sZXMiOlsieGtvcmluZ19yb2xlIl19LCJicm9rZXIiOnsicm9sZXMiOlsicmVhZC10b2tlbiJdfSwiYWNjb3VudCI6eyJyb2xlcyI6WyJtYW5hZ2UtYWNjb3VudCIsInZpZXctYXBwbGljYXRpb25zIiwidmlldy1jb25zZW50Iiwidmlldy1ncm91cHMiLCJtYW5hZ2UtYWNjb3VudC1saW5rcyIsIm1hbmFnZS1jb25zZW50IiwiZGVsZXRlLWFjY291bnQiLCJ2aWV3LXByb2ZpbGUiXX19LCJzY29wZSI6InByb2ZpbGUgZW1haWwiLCJlbWFpbF92ZXJpZmllZCI6dHJ1ZSwibmFtZSI6IkVsb2hpbSIsInByZWZlcnJlZF91c2VybmFtZSI6Imp1bmlvcnRhZ25lMjAwMUBnbWFpbC5jb20iLCJnaXZlbl9uYW1lIjoiRWxvaGltIiwiZW1haWwiOiJqdW5pb3J0YWduZTIwMDFAZ21haWwuY29tIn0.b-ptedOAUrJ05eKFb4m5Prvy50uBohPPzpnUEiqMiif38NTZmB3dQA7YPJ1E0PGJt_p7Fr474uqn5yediQQcTvQdDo0p17pFORUUc5UWwbMzuXXwHEmdvF-p_UuEQkY6HVN25-kafnyn9xkSgqOge-q48iTB0MYQn5QbuGBKg7GeVv8us-hqc6oD4p80rM5WxyyeD0O74qEC--Q2TmwnVHmLlaPnR4t6noiDKxvb9wJ2-_lsi-ObpFsS-5koA-wuKFLg4MhKUd_28ciVDonHvp3XPXh-mkovQKuAwa_nj0603pxYADWN6bNrQ2QghMZrQeJsc07hX50hwl6-Nhw5tA; connect.sid=s%3AXKXgjhgxaCk4qd6w3r2tcOykhK8cUYzX.aBZ78%2BAZiGZzu8SfJyg222T9FxYdCugEc8eTv22hsbU'

echo ""
echo "📋 ÉTAPE 1: INFORMATIONS GÉNÉRALES"
echo "=================================="
echo "Création du programme avec les informations de base"

curl --location "${BASE_URL}/general" \
--header "${COOKIE}" \
--form 'name="Programme de Financement Innovant 2025 - Étapes"' \
--form 'acronym="PFI2025-STEPS"' \
--form 'aim="Financing"' \
--form 'description="Programme de financement créé avec le processus étape par étape"' \
--form 'generalObjective="Soutenir l'\''écosystème entrepreneurial africain"' \
--form 'specificObjectives[0]="Financer 100 startups"' \
--form 'specificObjectives[1]="Créer 2000 emplois"' \
--form 'totalAmountAllocated="50000000"' \
--form 'currency="FCFA"' \
--form 'participantCount="150"' \
--form 'location="Cameroun, Gabon, Tchad"'

echo ""
echo "⚠️  IMPORTANT: Récupérez le programId retourné par l'étape 1 et remplacez PROGRAM_ID ci-dessous"
echo ""

# Variables à remplacer après l'étape 1
PROGRAM_ID="PROGRAM_ID_FROM_STEP_1"

echo ""
echo "👥 ÉTAPE 2: STAKEHOLDERS"
echo "========================"
echo "Ajout des parties prenantes du programme"

curl --location "${BASE_URL}/${PROGRAM_ID}/stakeholders" \
--header "${COOKIE}" \
--header 'Content-Type: application/json' \
--data '{
  "program_In_Actors": [
    {
      "role": "coordinator",
      "name": "Marie-Ange NGUEMA",
      "email": "marie.nguema@xkorin.com",
      "phone": "+237690123456",
      "company": "Xkorin"
    },
    {
      "role": "evaluator",
      "name": "Dr. Jean-Baptiste MBALLA",
      "email": "jb.mballa@xkorin.com",
      "phone": "+237677654321",
      "company": "Xkorin"
    },
    {
      "role": "admin",
      "name": "Thomas EKOTTO",
      "email": "thomas.ekotto@xkorin.com",
      "phone": "+237655443322",
      "company": "Xkorin"
    }
  ]
}'

echo ""
echo "✅ ÉTAPE 3: CRITÈRES D'ÉLIGIBILITÉ"
echo "=================================="
echo "Configuration des critères d'éligibilité (route existante)"

curl --location "${BASE_URL}/${PROGRAM_ID}/eligibility-criteria" \
--header "${COOKIE}" \
--header 'Content-Type: application/json' \
--data '{
  "applicantType": "legalEntity",
  "criteria": [
    {
      "entity": "applicant",
      "standardFieldId": "company_sector",
      "condition": "in",
      "value": ["Agriculture", "Technologie", "Santé"]
    },
    {
      "entity": "applicant",
      "standardFieldId": "company_age",
      "condition": "less_than_or_equal_to",
      "value": "5"
    },
    {
      "entity": "project",
      "standardFieldId": "requested_funding",
      "condition": "between",
      "value": ["1000000", "10000000"]
    }
  ]
}'

echo ""
echo "⭐ ÉTAPE 4: CRITÈRES D'ÉVALUATION"
echo "================================="
echo "Configuration des critères d'évaluation (route existante)"

curl --location "${BASE_URL}/${PROGRAM_ID}/assessment-criteria" \
--header "${COOKIE}" \
--header 'Content-Type: application/json' \
--data '{
  "criteria": [
    {
      "optionId": "667813eb4333d59588d42d08",
      "description": "Viabilité économique et modèle d'\''affaires"
    },
    {
      "optionId": "667814644333d59588d42d10",
      "description": "Innovation et différenciation technologique"
    },
    {
      "optionId": "6678148a4333d59588d42d18",
      "description": "Impact social et environnemental"
    }
  ]
}'

echo ""
echo "📅 ÉTAPE 5: PLANIFICATION"
echo "========================"
echo "Configuration de la planification avec les phases et étapes"

curl --location "${BASE_URL}/${PROGRAM_ID}/planning" \
--header "${COOKIE}" \
--header 'Content-Type: application/json' \
--data '{
  "planning": {
    "startDate": "2025-03-01T00:00:00.000Z"
  },
  "programSteps": [
    {
      "stepId": "67ee5e43c7ae04ebe100a02d",
      "startDate": "2025-03-01T00:00:00.000Z",
      "endDate": "2025-03-31T23:59:59.999Z",
      "status": "active"
    },
    {
      "stepId": "67ee5e55c7ae04ebe100a02e",
      "startDate": "2025-04-01T00:00:00.000Z",
      "endDate": "2025-04-30T23:59:59.999Z",
      "status": "pending"
    },
    {
      "stepId": "67ee5e91c7ae04ebe100a031",
      "startDate": "2025-05-01T00:00:00.000Z",
      "endDate": "2025-05-31T23:59:59.999Z",
      "status": "pending"
    },
    {
      "stepId": "67e209fafcaf986a824946ba",
      "startDate": "2025-06-01T00:00:00.000Z",
      "endDate": "2025-06-30T23:59:59.999Z",
      "status": "pending"
    }
  ]
}'

echo ""
echo "🎉 PROCESSUS TERMINÉ!"
echo "===================="
echo "Le programme a été créé avec succès en suivant toutes les étapes."
echo ""
echo "Pour consulter le timing des phases:"
echo "curl GET http://localhost:4005/xkorin/api/v1/front-office/phase-timing/${PROGRAM_ID}/timeline"
echo ""
echo "Pour voir la phase active actuelle:"
echo "curl GET http://localhost:4005/xkorin/api/v1/front-office/phase-timing/${PROGRAM_ID}/current-phase"
