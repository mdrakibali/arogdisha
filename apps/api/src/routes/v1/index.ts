import { OpenAPIHono } from "@hono/zod-openapi"

import { defaultHook } from "../../middleware/defaultHook"
import clinicsRouter from "../../modules/clinics/clinics.routes"
import doctorsRouter from "../../modules/doctors/doctors.routes"
import geographyRouter from "../../modules/geography/geography.routes"
import hospitalRouter from "../../modules/hospital/hospital.routes"
import searchRouter from "../../modules/search/search.routes"
import specialtiesRouter from "../../modules/specialties/specialties.routes"
import testsRouter from "../../modules/tests/tests.routes"
import usersRouter from "../../modules/users/users.routes"
import type { AppContext } from "../../types/env"
import healthRouter from "./health.routes"

const v1Router = new OpenAPIHono<AppContext>({ defaultHook })

v1Router.route("/", healthRouter)
v1Router.route("/me", usersRouter)
v1Router.route("/upazilas", geographyRouter)
v1Router.route("/specialties", specialtiesRouter)
v1Router.route("/hospital", hospitalRouter)
v1Router.route("/doctors", doctorsRouter)
v1Router.route("/clinics", clinicsRouter)
v1Router.route("/tests", testsRouter)
v1Router.route("/search", searchRouter)

export default v1Router

