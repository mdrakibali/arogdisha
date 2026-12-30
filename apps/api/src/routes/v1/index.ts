import { OpenAPIHono } from "@hono/zod-openapi"

import { defaultHook } from "../../middleware/defaultHook"
import { limitPublicReads } from "../../middleware/rate-limit"
import {
  cachePublicCatalog,
  invalidatePublicCatalog,
} from "../../middleware/public-cache"
import mediaRouter from "../../modules/media/media.routes"
import adminRouter from "../../modules/admin/routes"
import ambulancesRouter from "../../modules/ambulances/ambulances.routes"
import assistantRouter from "../../modules/assistant/assistant.routes"
import bloodBanksRouter from "../../modules/blood-banks/blood-banks.routes"
import bloodDonorsRouter from "../../modules/blood-donors/blood-donors.routes"
import clinicsRouter from "../../modules/clinics/clinics.routes"
import communityRouter from "../../modules/community/community.routes"
import contributionsRouter from "../../modules/contributions/contributions.routes"
import doctorsRouter from "../../modules/doctors/doctors.routes"
import donorCardRouter from "../../modules/donor-card/donor-card.routes"
import emergencyRouter from "../../modules/emergency/emergency.routes"
import geographyRouter from "../../modules/geography/geography.routes"
import homeRouter from "../../modules/home/home.routes"
import hospitalRouter from "../../modules/hospital/hospital.routes"
import mobileAuthRouter from "../../modules/mobile-auth/mobile-auth.routes"
import notificationsRouter from "../../modules/notifications/notifications.routes"
import pharmaciesRouter from "../../modules/pharmacies/pharmacies.routes"
import reviewsRouter from "../../modules/reviews/reviews.routes"
import savedItemsRouter from "../../modules/saved-items/saved-items.routes"
import searchRouter from "../../modules/search/search.routes"
import specialtiesRouter from "../../modules/specialties/specialties.routes"
import testsRouter from "../../modules/tests/tests.routes"
import usersRouter from "../../modules/users/users.routes"
import type { AppContext } from "../../types/env"
import healthRouter from "./health.routes"

const v1Router = new OpenAPIHono<AppContext>({ defaultHook })
v1Router.use("*", limitPublicReads)
v1Router.use("*", cachePublicCatalog)
v1Router.use("*", invalidatePublicCatalog)

v1Router.route("/", healthRouter)
v1Router.route("/me/saved", savedItemsRouter)
v1Router.route("/me/notifications", notificationsRouter)
v1Router.route("/me", usersRouter)
v1Router.route("/mobile-auth", mobileAuthRouter)
v1Router.route("/home", homeRouter)
v1Router.route("/upazilas", geographyRouter)
v1Router.route("/specialties", specialtiesRouter)
v1Router.route("/hospital", hospitalRouter)
v1Router.route("/doctors", doctorsRouter)
v1Router.route("/clinics", clinicsRouter)
v1Router.route("/blood-banks", bloodBanksRouter)
v1Router.route("/pharmacies", pharmaciesRouter)
v1Router.route("/ambulances", ambulancesRouter)
v1Router.route("/emergency", emergencyRouter)
v1Router.route("/tests", testsRouter)
v1Router.route("/media", mediaRouter)
v1Router.route("/search", searchRouter)
v1Router.route("/reviews", reviewsRouter)
v1Router.route("/contributions", contributionsRouter)
v1Router.route("/blood-donors", bloodDonorsRouter)
v1Router.route("/community", communityRouter)
v1Router.route("/assistant", assistantRouter)
v1Router.route("/donor-card", donorCardRouter)
v1Router.route("/admin", adminRouter)

export default v1Router
