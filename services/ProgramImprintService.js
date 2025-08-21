const programImprintRepository = require('../repositories/ProgramImprintRepository');
const Exam = require('../models/Exam');
const Person = require('../models/Person');
const Company = require('../models/Company');
const UsagerRepository = require('../repositories/UsagerRepository');
const CompanyRepository = require('../repositories/CompanyRepository');
const UserRepository = require('../repositories/UserRepository');
const ProgramImprintCreationFailedError = require('../exceptions/ProgramImprintCreationFailedError');
const ProgramImprintInvalidDataError = require('../exceptions/ProgramImprintInvalidDataError');
const logger = require('../logger');
const ProgramImprintCompaniesFetchFailedError = require('../exceptions/ProgramImprintCompaniesFetchFailedError');

class ProgramImprintService {
    async create(payload) {
        try {
            if (!payload || typeof payload !== 'object') {
                throw new ProgramImprintInvalidDataError();
            }

            return await programImprintRepository.create(payload);
        } catch (error) {
            if (error instanceof ProgramImprintInvalidDataError) {
                throw error; // Re-throw known errors
            }
            throw new ProgramImprintCreationFailedError(); 
        }
    }

    async getParticipantsAndCompaniesByProgram(programId, options) {
        try {
          // 1. Create a RegExp for searching the user's name if needed
          const searchRegex = new RegExp(options.search, 'i'); // Used to search participant's user name
      
          // 2. Calculate the number of documents to skip for pagination
          const skip = (options.page - 1) * options.limit;
      
          // 3. Find all exams linked to the program (paginated)
          //    We are NOT filtering by user name here because Exam does NOT store `user.name`.
          const exams = await Exam.find({ programId })
            .select('usagerId')
            .skip(skip)
            .limit(options.limit)
            .lean();
      
          // 4. Extract the IDs of the usagers from the retrieved exams
          const usagerIds = exams.map(exam => exam.usagerId);
      
          // 5. Retrieve the details of the usagers from your repository
          //    (Assuming `getUsagerByIds` or a similar method exists in UsagerRepository)
          const participants = await UsagerRepository.getUsagerByIds(usagerIds);
      
          // 6. If we want to search by the user's name, we need to fetch the `user` document
          //    for each `usager` and filter manually here:
          let filteredParticipants = [];
          if (options.search) {
            for (const participant of participants) {
              // participant.user_id might be an array (e.g., [ObjectId]), so adjust accordingly
              // Here we assume the first entry in `user_id` is the user's ObjectId
              const userId = Array.isArray(participant.user_id) 
                ? participant.user_id[0] 
                : participant.user_id;
      
              // Fetch the user document (assuming UserRepository or a similar method)
              const userDoc = await UserRepository.getUserById(userId);
      
              // Check if the user's name matches the search regex
              if (userDoc && searchRegex.test(userDoc.name)) {
                filteredParticipants.push(participant);
              }
            }
          } else {
            // If there is no search, all participants pass
            filteredParticipants = participants;
          }
      
          // 7. For each participant, retrieve the company info
          const participantsWithCompany = await Promise.all(
            filteredParticipants.map(async (participant) => {
              const company = await CompanyRepository.getCompany(participant.company_id);
              return {
                participant,
                company,
              };
            })
          );
      
          // 8. Count the total number of matching participants for pagination
          //    (If you need to accurately reflect the search filter in totalDocs,
          //     you would have to do a similar filtering process for the count or use an aggregate query.)
          const totalParticipants = await Exam.countDocuments({ programId });
      
          // 9. Calculate total number of pages
          const totalPages = Math.ceil(totalParticipants / options.limit);
      
          // 10. Determine next or previous page
          const hasNextPage = options.page < totalPages;
          const hasPrevPage = options.page > 1;
      
          const nextPage = hasNextPage ? options.page + 1 : null;
          const prevPage = hasPrevPage ? options.page - 1 : null;
      
          return {
            participantsWithCompany,
            pagination: {
              hasNextPage,
              hasPrevPage,
              limit: options.limit,
              nextPage,
              page: options.page,
              pagingCounter: skip + 1,
              prevPage,
              totalDocs: totalParticipants,
              totalPages
            }
          };
        } catch (error) {

          logger.error('Error fetching participants and companies:', error);
          throw new ProgramImprintCompaniesFetchFailedError();
        }
      }
      

      async getImprintsForProgram(programId){
        try{
          const programImprints = await programImprintRepository.findImprintsByProgramId(programId);
          return programImprints;
        }
        catch(error){
          logger.error('Error fetching imprint For Program', error);
          throw new ProgramImprintInvalidDataError();
        }
        
      }

      async createMultiple(payloadArray) {
        try {
          if (!Array.isArray(payloadArray) || payloadArray.length === 0) {
            throw new ProgramImprintInvalidDataError();
        }

        return await programImprintRepository.insertMany(payloadArray);
        } catch (error) {
          if (error instanceof ProgramImprintInvalidDataError) {
            throw error;
          }
          throw new ProgramImprintCreationFailedError();
        }
      }

      async deleteByProgramId(programId) {
        try {
          if (!programId) {
            throw new ProgramImprintInvalidDataError();
          }

          return await programImprintRepository.deleteByProgramId(programId);
        } catch (error) {
          if (error instanceof ProgramImprintInvalidDataError) {
            throw error;
          }
          logger.error('Error deleting program imprints:', error);
          throw new ProgramImprintCreationFailedError();
        }
      }

}

const programImprintService = new ProgramImprintService();
module.exports = programImprintService;