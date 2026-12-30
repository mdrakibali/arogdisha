import { OpenAPIHono } from "@hono/zod-openapi"

import { requireAuth } from "../../middleware/authentication"
import { defaultHook } from "../../middleware/defaultHook"
import { limitAdmin, limitAdminPreAuth } from "../../middleware/rate-limit"
import type { AppContext } from "../../types/env"
import adminAuditRouter from "./audit/admin-audit.routes"
import adminCommunityRouter from "./community/admin-community.routes"
import adminDashboardRouter from "./dashboard/admin-dashboard.routes"
import adminAmbulancesRouter from "./directory/admin-ambulances.routes"
import adminCatalogSearchRouter from "./directory/admin-catalog-search.routes"
import adminCatalogRouter from "./directory/admin-catalog.routes"
import adminContextualDirectoryRouter from "./directory/admin-contextual-directory.routes"
import adminDirectoryDetailRouter from "./directory/admin-directory-detail.routes"
import adminDoctorsRouter from "./directory/admin-doctors.routes"
import adminFacilitiesRouter from "./directory/admin-facilities.routes"
import adminTestsRouter from "./directory/admin-tests.routes"
import adminFilesRouter from "./files/admin-files.routes"
import adminModerationRouter from "./moderation/admin-moderation.routes"
import adminRolesRouter from "./roles/admin-roles.routes"
import adminUsersRouter from "./users/admin-users.routes"
import adminVerificationRouter from "./verification/admin-verification.routes"

const adminRouter = new OpenAPIHono<AppContext>({ defaultHook })

adminRouter.use("*", limitAdminPreAuth, requireAuth, limitAdmin)

adminRouter.route("/dashboard", adminDashboardRouter)
adminRouter.route("/audit-events", adminAuditRouter)
adminRouter.route("/community", adminCommunityRouter)
adminRouter.route("/users", adminUsersRouter)
adminRouter.route("/role-delegations", adminRolesRouter)
adminRouter.route("/files", adminFilesRouter)
adminRouter.route("/", adminDirectoryDetailRouter)
adminRouter.route("/", adminContextualDirectoryRouter)
adminRouter.route("/", adminAmbulancesRouter)
adminRouter.route("/", adminCatalogSearchRouter)
adminRouter.route("/", adminCatalogRouter)
adminRouter.route("/", adminDoctorsRouter)
adminRouter.route("/", adminFacilitiesRouter)
adminRouter.route("/", adminTestsRouter)
adminRouter.route("/", adminVerificationRouter)
adminRouter.route("/", adminModerationRouter)

export default adminRouter
