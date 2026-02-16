import { Router } from 'express';
import add_organization_userRouter from './add-organization-user.js';
import analyze_qualitativeRouter from './analyze-qualitative.js';
import create_notificationRouter from './create-notification.js';
import delete_userRouter from './delete-user.js';
import generate_report_narrativeRouter from './generate-report-narrative.js';
import project_chatbotRouter from './project-chatbot.js';
import resend_invitationRouter from './resend-invitation.js';
import send_invitation_emailRouter from './send-invitation-email.js';
import setup_first_adminRouter from './setup-first-admin.js';
import share_reportRouter from './share-report.js';

const router = Router();

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Mount all function routes
router.use(add_organization_userRouter);
router.use(analyze_qualitativeRouter);
router.use(create_notificationRouter);
router.use(delete_userRouter);
router.use(generate_report_narrativeRouter);
router.use(project_chatbotRouter);
router.use(resend_invitationRouter);
router.use(send_invitation_emailRouter);
router.use(setup_first_adminRouter);
router.use(share_reportRouter);

export default router;
