-- Create function to notify on survey response
CREATE OR REPLACE FUNCTION create_survey_response_notification()
RETURNS TRIGGER AS $$
DECLARE
  v_survey_creator uuid;
  v_survey_title text;
  v_submitter_name text;
BEGIN
  -- Get survey creator and title
  SELECT created_by, title INTO v_survey_creator, v_survey_title
  FROM surveys
  WHERE id = NEW.survey_id;
  
  -- Get submitter name
  SELECT name INTO v_submitter_name
  FROM profiles
  WHERE user_id = NEW.submitted_by;
  
  -- Don't notify if creator submitted their own survey
  IF v_survey_creator IS NOT NULL AND v_survey_creator != NEW.submitted_by THEN
    INSERT INTO notifications (user_id, type, title, message, link, metadata)
    VALUES (
      v_survey_creator,
      'user',
      'New Survey Response',
      COALESCE(v_submitter_name, 'Someone') || ' submitted a response to "' || v_survey_title || '"',
      '/surveys',
      jsonb_build_object(
        'survey_id', NEW.survey_id,
        'response_id', NEW.id,
        'survey_title', v_survey_title
      )
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger for survey responses
DROP TRIGGER IF EXISTS notify_survey_response ON survey_responses;
CREATE TRIGGER notify_survey_response
AFTER INSERT ON survey_responses
FOR EACH ROW
EXECUTE FUNCTION create_survey_response_notification();

-- Create function to notify on team member addition
CREATE OR REPLACE FUNCTION create_team_member_notification()
RETURNS TRIGGER AS $$
DECLARE
  v_project_name text;
  v_role_name text;
BEGIN
  -- Get project name
  SELECT name INTO v_project_name
  FROM projects
  WHERE id = NEW.project_id;
  
  -- Get role name
  SELECT name INTO v_role_name
  FROM roles
  WHERE id = NEW.role_id;
  
  -- Notify the added user
  IF NEW.user_id IS NOT NULL THEN
    INSERT INTO notifications (user_id, type, title, message, link, metadata)
    VALUES (
      NEW.user_id,
      'user',
      'Added to Project',
      'You have been added to "' || v_project_name || '" as ' || COALESCE(v_role_name, 'team member'),
      '/projects/' || NEW.project_id,
      jsonb_build_object(
        'project_id', NEW.project_id,
        'project_name', v_project_name,
        'role_name', v_role_name
      )
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger for team member addition
DROP TRIGGER IF EXISTS notify_team_member_added ON project_team;
CREATE TRIGGER notify_team_member_added
AFTER INSERT ON project_team
FOR EACH ROW
EXECUTE FUNCTION create_team_member_notification();

-- Create function to notify on document upload
CREATE OR REPLACE FUNCTION create_document_upload_notification()
RETURNS TRIGGER AS $$
DECLARE
  v_project_name text;
  v_uploader_name text;
  v_team_member RECORD;
BEGIN
  -- Get project name
  SELECT name INTO v_project_name
  FROM projects
  WHERE id = NEW.project_id;
  
  -- Get uploader name
  SELECT name INTO v_uploader_name
  FROM profiles
  WHERE user_id = NEW.uploaded_by;
  
  -- Notify all project team members except the uploader
  FOR v_team_member IN
    SELECT DISTINCT user_id
    FROM project_team
    WHERE project_id = NEW.project_id
      AND user_id != NEW.uploaded_by
      AND user_id IS NOT NULL
  LOOP
    INSERT INTO notifications (user_id, type, title, message, link, metadata)
    VALUES (
      v_team_member.user_id,
      'user',
      'New Document Uploaded',
      COALESCE(v_uploader_name, 'Someone') || ' uploaded "' || NEW.file_name || '" to "' || v_project_name || '"',
      '/projects/' || NEW.project_id,
      jsonb_build_object(
        'project_id', NEW.project_id,
        'project_name', v_project_name,
        'document_id', NEW.id,
        'file_name', NEW.file_name
      )
    );
  END LOOP;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger for document uploads
DROP TRIGGER IF EXISTS notify_document_uploaded ON project_documents;
CREATE TRIGGER notify_document_uploaded
AFTER INSERT ON project_documents
FOR EACH ROW
EXECUTE FUNCTION create_document_upload_notification();