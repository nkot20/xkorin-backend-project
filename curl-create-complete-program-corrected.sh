#!/bin/bash

# Script curl CORRIGÉ pour créer un programme complet via create-complete-program
# Utilise la structure attendue par le service avec les 5 steps

echo "🚀 CRÉATION D'UN PROGRAMME COMPLET - VERSION CORRIGÉE"
echo "==================================================="
echo ""

curl --location 'http://localhost:4005/xkorin/api/v1/front-office/program-setup/create-complete-program' \
--header 'Cookie: accessToken=eyJhbGciOiJSUzI1NiIsInR5cCIgOiAiSldUIiwia2lkIiA6ICIxYXA4WFN1clFLZ0xWM3FvN184UC1zS0xQMTNTaVVUaXFSb1ZIQzZGT0lRIn0.eyJleHAiOjE3NTc0MDE1MDQsImlhdCI6MTc1NzM5NzkwNCwianRpIjoiN2YwMzdjNzEtN2QxMS00MDFjLTk1YzAtZjM5NzcwZGRjNzA4IiwiaXNzIjoiaHR0cDovLzE4NS45OC4xMzkuMjAyL2F1dGgvcmVhbG1zL3hrb3Jpbi1yZWFsbSIsImF1ZCI6WyJyZWFsbS1tYW5hZ2VtZW50IiwiYnJva2VyIiwiYWNjb3VudCJdLCJzdWIiOiI3MDA3YWFiMy03OWRmLTQzNDctYmQ4MC1mZTM2MDcxZjBiZDMiLCJ0eXAiOiJCZWFyZXIiLCJhenAiOiJ4a29yaW5nX0F1dGgiLCJzaWQiOiI4YmQ4OTEwYS04OTkyLTQ1MGQtYTU2Zi1jZmQwYjdhY2M5ODIiLCJhY3IiOiIxIiwiYWxsb3dlZC1vcmlnaW5zIjpbIi8qIl0sInJlYWxtX2FjY2VzcyI6eyJyb2xlcyI6WyJvZmZsaW5lX2FjY2VzcyIsImRlZmF1bHQtcm9sZXMteGtvcmluLXJlYWxtIiwidW1hX2F1dGhvcml6YXRpb24iXX0sInJlc291cmNlX2FjY2VzcyI6eyJyZWFsbS1tYW5hZ2VtZW50Ijp7InJvbGVzIjpbImltcGVyc29uYXRpb24iLCJjcmVhdGUtY2xpZW50Il19LCJ4a29yaW5nX0F1dGgiOnsicm9sZXMiOlsieGtvcmluZ19yb2xlIl19LCJicm9rZXIiOnsicm9sZXMiOlsicmVhZC10b2tlbiJdfSwiYWNjb3VudCI6eyJyb2xlcyI6WyJtYW5hZ2UtYWNjb3VudCIsInZpZXctYXBwbGljYXRpb25zIiwidmlldy1jb25zZW50Iiwidmlldy1ncm91cHMiLCJtYW5hZ2UtYWNjb3VudC1saW5rcyIsIm1hbmFnZS1jb25zZW50IiwiZGVsZXRlLWFjY291bnQiLCJ2aWV3LXByb2ZpbGUiXX19LCJzY29wZSI6InByb2ZpbGUgZW1haWwiLCJlbWFpbF92ZXJpZmllZCI6dHJ1ZSwibmFtZSI6IkVsb2hpbSIsInByZWZlcnJlZF91c2VybmFtZSI6Imp1bmlvcnRhZ25lMjAwMUBnbWFpbC5jb20iLCJnaXZlbl9uYW1lIjoiRWxvaGltIiwiZW1haWwiOiJqdW5pb3J0YWduZTIwMDFAZ21haWwuY29tIn0.F_XN8nCnc_kIqqb2-vNdvV0XxefeOtNvkyjfG6ml11pLA-gCmdoSqor0sTwPLAq10WicT6PoVuUQwmjiEf0HJC6CvmQU7trgfigDivQVLTJ9p9Ywo4hTF91VwRbuggGfdxL-y0liqaKdiY8byRwHWqAEiep7MCuTn1pvt50jlZopJO0_b7X3k7guOlTWVWIYYKgTPTKcNFEB9BKPdEC5Sndj8_myWionrKPS1iiX2XVcmktkGVN81O7LTcpUvhp3opcgcjGVyQoiqeoQu39h51v5kdRVSegqD--Ey3wxe4PGZ-x5USTNs0eGmgZ5dG43lM1CpThHXqWxgJPcu_6eBQ; connect.sid=s%3AzuVlU6uIX5VEV_OhBoBaTk5uvyl6yLVS.DgqjZrv63djVjznU0NETQMuEd%2B0o%2BNNYKlhuKq%2FzQUE; refreshToken=eyJhbGciOiJIUzUxMiIsInR5cCIgOiAiSldUIiwia2lkIiA6ICIyYzNhOTRjOC05MjU3LTQ1NGEtYWM1ZC01MTIzOTI4M2E1MzcifQ.eyJleHAiOjE3NTc0MzM5MDQsImlhdCI6MTc1NzM5NzkwNCwianRpIjoiMDk5ZmVmNWItODYxNS00Y2M3LWJhNzItZGM4M2QzZmNlYmY2IiwiaXNzIjoiaHR0cDovLzE4NS45OC4xMzkuMjAyL2F1dGgvcmVhbG1zL3hrb3Jpbi1yZWFsbSIsImF1ZCI6Imh0dHA6Ly8xODUuOTguMTM5LjIwMi9hdXRoL3JlYWxtcy94a29yaW4tcmVhbG0iLCJzdWIiOiI3MDA3YWFiMy03OWRmLTQzNDctYmQ4MC1mZTM2MDcxZjBiZDMiLCJ0eXAiOiJSZWZyZXNoIiwiYXpwIjoieGtvcmluZ19BdXRoIiwic2lkIjoiOGJkODkxMGEtODk5Mi00NTBkLWE1NmYtY2ZkMGI3YWNjOTgyIiwic2NvcGUiOiJwcm9maWxlIGVtYWlsIGFjciByb2xlcyB3ZWItb3JpZ2lucyBiYXNpYyIsInJldXNlX2lkIjoiZDVlMDA3OTMtMGZjOC00Mzg4LTljMmEtMDUzMWMxYmFiZjI4In0.YtoBYYpji2UUVj60KseZhN3QlmxPHdALH8CMOM437qb7qTeVIYWTNwaFQrjf0VpXE848ZMps4PLQykZTvqbq7w' \
--form 'programData="{
  \"step1\": {
    \"name\": \"Programme Test 2025\",
    \"description\": \"Description du programme de test\",
    \"category\": \"Training\",
    \"aim\": \"Financing\",
    \"organizationId\": \"68bfb61055907c9a04ff4679\",
    \"currency\": \"68beb7fe3f1813aee694c104\",
    \"totalAmountAllocated\": 50000,
    \"participantCount\": 100,
    \"executionLocation\": \"Yaoundé, Cameroun\"
  },
  \"step2\": {
    \"stakeholders\": [
      {
        \"role\": \"coordinator\",
        \"name\": \"Dr. Coordinator\",
        \"email\": \"coordinator@example.com\",
        \"phone\": \"+237123456789\",
        \"company\": \"Partner Organization\"
      },
      {
        \"role\": \"evaluator\",
        \"name\": \"Jean Evaluator\",
        \"email\": \"evaluator@example.com\",
        \"phone\": \"+237987654321\",
        \"company\": \"Evaluation Corp\"
      }
    ]
  },
  \"step3\": {
    \"applicantType\": \"naturalPerson\",
    \"criteria\": [
      {
        \"entity\": \"applicant\",
        \"standardFieldId\": \"68bfb82655907c9a04ff467c\",
        \"optionId\": \"667813eb4333d59588d42d08\",
        \"condition\": \"less_than_or_equal_to\",
        \"value\": \"2008-01-01\",
        \"description\": \"Email validation required\"
      }
    ]
  },
  \"step4\": {
    \"criteria\": [
      {
        \"title\": \"Academic Performance\",
        \"description\": \"Evaluate academic achievements\",
        \"optionId\": \"667813eb4333d59588d42d08\"
      }
    ]
  },
  \"step5\": {
    \"startDate\": \"2025-01-15T00:00:00.000Z\",
    \"programSteps\": [
      {
        \"stepId\": \"67ee5e43c7ae04ebe100a02d\",
        \"startDate\": \"2025-01-15T00:00:00.000Z\",
        \"endDate\": \"2025-01-30T00:00:00.000Z\",
        \"status\": \"pending\"
      }
    ]
  },
  \"organizationId\": \"68bfb61055907c9a04ff4679\"
}"' \
--form 'logoProgram=@"public/uploads/programs/logos/1757342016986-985823249.png"'

echo ""
echo ""
echo "✅ CORRECTIONS APPORTÉES :"
echo "=========================="
echo ""
echo "🔧 Structure des données : step1, step2, step3, step4, step5"
echo "👥 Stakeholders : role 'coordinator' au lieu de 'Partner'"
echo "📝 Validation : conditions compatibles avec les schemas Joi"
echo "🏢 Organization : intégration avec UserOrganisation"
echo "📋 Criteria : structure compatible avec CriteriaEligibility"
echo "⚖️  Evaluation : utilisation des optionId corrects"
echo "📅 Planning : programSteps avec stepId valides"
echo ""