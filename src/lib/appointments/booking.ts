import DepartmentModel from "@/models/Department";
import connectDB from "../mongodb";
import DoctorModel from "@/models/Doctor";
import UserModel from "@/models/User";

export async function getAppointmentBookingOptions() {
    await connectDB()

    const departments = await DepartmentModel
        .find({ isActive: true })
        .select("_id name description")
        .sort({ name: 1 })
        .lean()

    if (departments.length === 0) {
        return {
            departments: [],
            doctors: []
        }
    }

    const departmentIds = departments.map((department) => department._id)

    const doctors = await DoctorModel
        .find({
            isAvailable: true,
            department: { $in: departmentIds },
        })
        .select("_id user department specialization qualification experienceYears consultationFee weeklySchedule")
        .populate({
            path: "user",
            model: UserModel,
            select: "name isActive",
            match: { isActive: true },
        })
        .populate({
            path: "department",
            select: "name",
            match: { isActive: true },
        })
        .sort({ specialization: 1 })
        .lean()

    const formattedDoctors = doctors
        .filter((doctor: any) => doctor.user && doctor.department)
        .map((doctor: any) => ({
            id: doctor._id.toString(),
            name: doctor.user.name,
            departmentId: doctor.department._id.toString(),
            departmentName: doctor.department.name,
            specialization: doctor.specialization,
            qualification: doctor.qualification,
            experienceYears: doctor.experienceYears,
            consultationFee: doctor.consultationFee,
            weeklySchedule: (doctor.weeklySchedule || []).map(
                (schedule: any) => ({
                    day: schedule.day,
                    startTime: schedule.startTime,
                    endTime: schedule.endTime,
                    slotDurationMinutes: schedule.slotDurationMinutes,
                })
            ),
        }))

    const formattedDepartments = departments.map((department) => ({
        id: department._id.toString(),
        name: department.name,
        description: department.description,
    }))

    return {
        departments: formattedDepartments,
        doctors: formattedDoctors
    }
}