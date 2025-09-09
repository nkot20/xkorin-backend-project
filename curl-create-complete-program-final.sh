#!/bin/bash

# Script curl FINAL pour créer un programme complet
# optionId rendu optionnel dans CriteriaEligibility

echo "🚀 CRÉATION D'UN PROGRAMME COMPLET - VERSION FINALE"
echo "=================================================="
echo ""

curl --location 'http://localhost:4005/xkorin/api/v1/front-office/program-setup/create-complete-program' \
--header 'Cookie: accessToken=eyJhbGciOiJSUzI1NiIsInR5cCIgOiAiSldUIiwia2lkIiA6ICIxYXA4WFN1clFLZ0xWM3FvN184UC1zS0xQMTNTaVVUaXFSb1ZIQzZGT0lRIn0.eyJleHAiOjE3NTc0MTA5MjMsImlhdCI6MTc1NzQwNzMyMywianRpIjoiMzUzZjFjODgtZGFhYS00Y2ZjLTgyZDMtNmU1MDRmZWMwMTRiIiwiaXNzIjoiaHR0cDovLzE4NS45OC4xMzkuMjAyL2F1dGgvcmVhbG1zL3hrb3Jpbi1yZWFsbSIsImF1ZCI6WyJyZWFsbS1tYW5hZ2VtZW50IiwiYnJva2VyIiwiYWNjb3VudCJdLCJzdWIiOiI3MDA3YWFiMy03OWRmLTQzNDctYmQ4MC1mZTM2MDcxZjBiZDMiLCJ0eXAiOiJCZWFyZXIiLCJhenAiOiJ4a29yaW5nX0F1dGgiLCJzaWQiOiI4NGNiNTU3NC0wZWJkLTRmOWMtOTFmZC1kNjk4MjY5YjZlNmQiLCJhY3IiOiIxIiwiYWxsb3dlZC1vcmlnaW5zIjpbIi8qIl0sInJlYWxtX2FjY2VzcyI6eyJyb2xlcyI6WyJvZmZsaW5lX2FjY2VzcyIsImRlZmF1bHQtcm9sZXMteGtvcmluLXJlYWxtIiwidW1hX2F1dGhvcml6YXRpb24iXX0sInJlc291cmNlX2FjY2VzcyI6eyJyZWFsbS1tYW5hZ2VtZW50Ijp7InJvbGVzIjpbImltcGVyc29uYXRpb24iLCJjcmVhdGUtY2xpZW50Il19LCJ4a29yaW5nX0F1dGgiOnsicm9sZXMiOlsieGtvcmluZ19yb2xlIl19LCJicm9rZXIiOnsicm9sZXMiOlsicmVhZC10b2tlbiJdfSwiYWNjb3VudCI6eyJyb2xlcyI6WyJtYW5hZ2UtYWNjb3VudCIsInZpZXctYXBwbGljYXRpb25zIiwidmlldy1jb25zZW50Iiwidmlldy1ncm91cHMiLCJtYW5hZ2UtYWNjb3VudC1saW5rcyIsIm1hbmFnZS1jb25zZW50IiwiZGVsZXRlLWFjY291bnQiLCJ2aWV3LXByb2ZpbGUiXX19LCJzY29wZSI6InByb2ZpbGUgZW1haWwiLCJlbWFpbF92ZXJpZmllZCI6dHJ1ZSwibmFtZSI6IkVsb2hpbSIsInByZWZlcnJlZF91c2VybmFtZSI6Imp1bmlvcnRhZ25lMjAwMUBnbWFpbC5jb20iLCJnaXZlbl9uYW1lIjoiRWxvaGltIiwiZW1haWwiOiJqdW5pb3J0YWduZTIwMDFAZ21haWwuY29tIn0.pu0_UR_j8wXeDoAqRv5hg4zSw38sP0-LMf1fVNhhYeCr82xKq5_66JJPEz6GjLLtU1fzsMwRiyQZMXYOGxkuQ_VdTD552dA8i0bqtY63qYz-i9SE1k-l7KlLyHPQnKc_bIx1O_VM8jplL3ClSbl9X1hshW2fSc1crBznntu0yyFxdTtuDFJVwNihAb6ArBQVyT35Dal3KlQzJjd8uL3sx4LcqGY8WBw1ZR7M1GzCO-m_tx1Y70SStE6_h3pOmiBO8oewY9_XLSbCNsIPnF7Yjjf7eZpgdfWdqbPklr4fZRq2g8iIJtZckUQ_Ospk1wzxqpVIJ7uGApLDidwRy4xnig; connect.sid=s%3AEuvRlTO0NeZcpDv20ntGqq-W_5h74cpP.VShKa0jfiLl8a6gUUqMBKXlfCRcWK0rKzEoYJC9mO64; refreshToken=eyJhbGciOiJIUzUxMiIsInR5cCIgOiAiSldUIiwia2lkIiA6ICIyYzNhOTRjOC05MjU3LTQ1NGEtYWM1ZC01MTIzOTI4M2E1MzcifQ.eyJleHAiOjE3NTc0NDMzMjMsImlhdCI6MTc1NzQwNzMyMywianRpIjoiMjg2MzI4ZDgtYmM3YS00NzA2LWI4Y2YtZTViYTI0NjAyMThhIiwiaXNzIjoiaHR0cDovLzE4NS45OC4xMzkuMjAyL2F1dGgvcmVhbG1zL3hrb3Jpbi1yZWFsbSIsImF1ZCI6Imh0dHA6Ly8xODUuOTguMTM5LjIwMi9hdXRoL3JlYWxtcy94a29yaW4tcmVhbG0iLCJzdWIiOiI3MDA3YWFiMy03OWRmLTQzNDctYmQ4MC1mZTM2MDcxZjBiZDMiLCJ0eXAiOiJSZWZyZXNoIiwiYXpwIjoieGtvcmluZ19BdXRoIiwic2lkIjoiODRjYjU1NzQtMGViZC00ZjljLTkxZmQtZDY5ODI2OWI2ZTZkIiwic2NvcGUiOiJwcm9maWxlIGVtYWlsIGFjciByb2xlcyB3ZWItb3JpZ2lucyBiYXNpYyIsInJldXNlX2lkIjoiYzAxNTgyMjEtMTFmMy00ZWNhLWE3YmQtNGRhYjcwNDIxNjRiIn0.679K3q5nsnXtmLpAF9wEcy9FJ_kNIpSRou3kjDXUFoHOaqA57yKNRp8970sr6q5FQvdcNEV6-tz5BlYI2oW1aw' \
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
        \"stepId\": \"application_step_id\",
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
echo "✅ CORRECTIONS FINALES APPLIQUÉES :"
echo "==================================="
echo ""
echo "🔧 CriteriaEligibility.optionId : required: false"
echo "📋 StandardFieldId : 68bfb82655907c9a04ff467c (votre field email)"
echo "⚖️  Step4 conserve optionId pour les critères d'évaluation"
echo "🎯 Step3 sans optionId obligatoire pour l'éligibilité"
echo ""