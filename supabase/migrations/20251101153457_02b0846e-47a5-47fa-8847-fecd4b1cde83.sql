-- Add means_of_verification column to logframe table
ALTER TABLE logframe 
ADD COLUMN means_of_verification TEXT;

COMMENT ON COLUMN logframe.means_of_verification IS 'Sources of data and methods for verification of indicators - describes how the indicator will be measured and verified';