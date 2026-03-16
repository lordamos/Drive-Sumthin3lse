"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { motion, AnimatePresence } from "framer-motion"
import { CheckCircle2, ChevronRight, ChevronLeft, AlertCircle, RefreshCcw, UploadCloud, X, FileImage } from "lucide-react"
import { submitApplication } from "@/app/actions"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

const phoneRegex = new RegExp(
  /^([+]?[\s0-9]+)?(\d{3}|[(]?[0-9]+[)])?([-]?[\s]?[0-9])+$/
);

const formSchema = z.object({
  firstName: z.string()
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name is too long"),
  lastName: z.string()
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name is too long"),
  email: z.string()
    .email("Please enter a valid email address"),
  phone: z.string()
    .min(10, "Phone number must be at least 10 digits")
    .regex(phoneRegex, "Please enter a valid phone number"),
  
  employmentStatus: z.enum(["employed", "self-employed", "unemployed", "other"], {
    message: "Please select a valid employment status",
  }),
  monthlyIncome: z.string()
    .min(1, "Monthly income is required")
    .refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
      message: "Monthly income must be a valid positive number",
    }),
  
  ref1Name: z.string().min(2, "Reference 1 name is required"),
  ref1Phone: z.string().min(10, "Must be at least 10 digits").regex(phoneRegex, "Invalid phone number"),
  ref2Name: z.string().min(2, "Reference 2 name is required"),
  ref2Phone: z.string().min(10, "Must be at least 10 digits").regex(phoneRegex, "Invalid phone number"),
  ref3Name: z.string().min(2, "Reference 3 name is required"),
  ref3Phone: z.string().min(10, "Must be at least 10 digits").regex(phoneRegex, "Invalid phone number"),
  licenseImage: z.string().min(1, "Please upload a clear photo of your driver's license"),
})

type FormData = z.infer<typeof formSchema>

const steps = [
  { id: "driver", title: "The Driver", fields: ["firstName", "lastName", "email", "phone"] },
  { id: "fuel", title: "The Fuel", fields: ["employmentStatus", "monthlyIncome"] },
  { id: "ignition", title: "3-Key Ignition", fields: ["ref1Name", "ref1Phone", "ref2Name", "ref2Phone", "ref3Name", "ref3Phone"] },
  { id: "license", title: "License", fields: ["licenseImage"] },
  { id: "review", title: "Review", fields: [] },
]

export default function MultiStepForm() {
  const [currentStep, setCurrentStep] = React.useState(0)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [isSuccess, setIsSuccess] = React.useState(false)
  const [showClearConfirm, setShowClearConfirm] = React.useState(false)
  const [agreement, setAgreement] = React.useState<string | null>(null)

  const {
    register,
    handleSubmit,
    trigger,
    reset,
    watch,
    setValue,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    mode: "onTouched",
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      employmentStatus: undefined,
      monthlyIncome: "",
      ref1Name: "",
      ref1Phone: "",
      ref2Name: "",
      ref2Phone: "",
      ref3Name: "",
      ref3Phone: "",
      licenseImage: "",
    }
  })

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    
    const validTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!validTypes.includes(file.type)) {
      setError("licenseImage", { type: "manual", message: "File must be a PNG, JPG, or WEBP image" })
      return
    }
    
    const maxSize = 5 * 1024 * 1024 // 5MB
    if (file.size > maxSize) {
      setError("licenseImage", { type: "manual", message: "Image size must be less than 5MB" })
      return
    }
    
    const reader = new FileReader()
    reader.onloadend = () => {
      setValue("licenseImage", reader.result as string, { shouldValidate: true })
      clearErrors("licenseImage")
    }
    reader.readAsDataURL(file)
  }

  const processData = async (data: FormData) => {
    setIsSubmitting(true)
    try {
      const result = await submitApplication(data)
      if (result.success) {
        setAgreement(result.agreementText)
        setIsSuccess(true)
        toast.success("Application submitted successfully!")
      } else {
        toast.error("Failed to submit application. Please try again.")
      }
    } catch (error) {
      console.error(error)
      toast.error("An unexpected error occurred.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const next = async () => {
    const fields = steps[currentStep].fields
    const output = await trigger(fields as any[], { shouldFocus: true })

    if (!output) return

    if (currentStep < steps.length - 1) {
      setCurrentStep((step) => step + 1)
    }
  }

  const prev = () => {
    if (currentStep > 0) {
      setCurrentStep((step) => step - 1)
    }
  }

  const handleClear = () => {
    reset()
    setCurrentStep(0)
    setShowClearConfirm(false)
  }

  if (isSuccess) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center space-y-6 py-12 text-center w-full max-w-3xl mx-auto"
      >
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="h-10 w-10" />
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-bold tracking-tight text-zinc-900">Application Approved</h2>
          <p className="text-lg text-zinc-500 max-w-md mx-auto">
            Please review and sign your generated agreement below to finalize the process.
          </p>
        </div>
        
        {agreement && (
          <div className="w-full text-left bg-zinc-50 p-6 rounded-2xl border border-zinc-200 h-[500px] overflow-y-auto text-sm text-zinc-700 whitespace-pre-wrap font-mono shadow-inner">
            {agreement}
          </div>
        )}

        <div className="flex gap-4 mt-8 w-full">
          <Button 
            size="lg" 
            variant="outline"
            onClick={() => {
              reset()
              setIsSuccess(false)
              setCurrentStep(0)
              setAgreement(null)
            }}
            className="flex-1"
          >
            Start New Application
          </Button>
          <Button size="lg" className="flex-1" onClick={() => window.location.reload()}>
            Sign Agreement & Finish
          </Button>
        </div>
      </motion.div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      {/* Progress Bar */}
      <div className="mb-12">
        <div className="flex items-center justify-between mb-4 relative">
          {/* Connecting Line */}
          <div className="absolute left-[20px] right-[20px] top-5 -z-10 h-[2px] bg-zinc-200">
            <motion.div 
              className="h-full bg-zinc-900"
              initial={{ width: "0%" }}
              animate={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
            />
          </div>
          
          {steps.map((step, index) => (
            <div key={step.id} className="flex flex-col items-center relative z-10">
              <div 
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-full border-2 bg-white text-sm font-semibold transition-colors duration-300",
                  currentStep > index ? "border-zinc-900 bg-zinc-900 text-white" : 
                  currentStep === index ? "border-zinc-900 text-zinc-900" : "border-zinc-200 text-zinc-400"
                )}
              >
                {currentStep > index ? <CheckCircle2 className="h-5 w-5" /> : index + 1}
              </div>
              <span className={cn(
                "absolute -bottom-6 text-xs font-medium whitespace-nowrap transition-colors duration-300",
                currentStep >= index ? "text-zinc-900" : "text-zinc-400"
              )}>
                {step.title}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Form Area */}
      <div className="relative rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm sm:p-12">
        
        {/* Clear Form Button */}
        <div className="absolute right-6 top-6 z-20">
          {showClearConfirm ? (
            <div className="flex items-center gap-2 bg-red-50 px-3 py-2 rounded-xl border border-red-100">
              <span className="text-xs font-medium text-red-800">Reset everything?</span>
              <button suppressHydrationWarning onClick={handleClear} className="text-xs font-bold text-red-600 hover:text-red-700">Yes</button>
              <button suppressHydrationWarning onClick={() => setShowClearConfirm(false)} className="text-xs font-medium text-zinc-500 hover:text-zinc-700">No</button>
            </div>
          ) : (
            <button 
              type="button"
              suppressHydrationWarning
              onClick={() => setShowClearConfirm(true)}
              className="flex items-center gap-2 text-sm font-medium text-zinc-400 hover:text-zinc-900 transition-colors"
            >
              <RefreshCcw className="h-4 w-4" />
              <span className="hidden sm:inline">Start Over</span>
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit(processData)} className="mt-4">
          <div className="min-h-[380px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -20, opacity: 0 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              >
                {/* STEP 1: The Driver */}
                {currentStep === 0 && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <h2 className="text-2xl font-bold tracking-tight text-zinc-900">Who&apos;s driving?</h2>
                      <p className="text-zinc-500">Basic details to get the engine started.</p>
                    </div>
                    
                    <div className="grid gap-6 sm:grid-cols-2">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-zinc-900">First Name</label>
                        <Input placeholder="John" {...register("firstName")} className={errors.firstName ? "border-red-500 focus-visible:ring-red-500" : ""} />
                        {errors.firstName && <p className="text-sm text-red-500 flex items-center gap-1"><AlertCircle className="h-3 w-3"/>{errors.firstName.message}</p>}
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-zinc-900">Last Name</label>
                        <Input placeholder="Doe" {...register("lastName")} className={errors.lastName ? "border-red-500 focus-visible:ring-red-500" : ""} />
                        {errors.lastName && <p className="text-sm text-red-500 flex items-center gap-1"><AlertCircle className="h-3 w-3"/>{errors.lastName.message}</p>}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-zinc-900">Email Address</label>
                      <Input type="email" placeholder="john@example.com" {...register("email")} className={errors.email ? "border-red-500 focus-visible:ring-red-500" : ""} />
                      {errors.email && <p className="text-sm text-red-500 flex items-center gap-1"><AlertCircle className="h-3 w-3"/>{errors.email.message}</p>}
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-zinc-900">Phone Number</label>
                      <Input type="tel" placeholder="(555) 000-0000" {...register("phone")} className={errors.phone ? "border-red-500 focus-visible:ring-red-500" : ""} />
                      {errors.phone && <p className="text-sm text-red-500 flex items-center gap-1"><AlertCircle className="h-3 w-3"/>{errors.phone.message}</p>}
                    </div>
                  </div>
                )}

                {/* STEP 2: The Fuel */}
                {currentStep === 1 && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <h2 className="text-2xl font-bold tracking-tight text-zinc-900">The Fuel</h2>
                      <p className="text-zinc-500">How are we powering this machine?</p>
                    </div>

                    <div className="space-y-4">
                      <label className="text-sm font-medium text-zinc-900">Employment Status</label>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {["employed", "self-employed", "unemployed", "other"].map((status) => (
                          <label 
                            key={status} 
                            className={cn(
                              "flex cursor-pointer items-center justify-center rounded-2xl border-2 p-4 text-sm font-medium capitalize transition-all hover:bg-zinc-50",
                              watch("employmentStatus") === status ? "border-zinc-900 bg-zinc-50 text-zinc-900" : "border-zinc-200 text-zinc-600"
                            )}
                          >
                            <input 
                              type="radio" 
                              value={status} 
                              className="sr-only" 
                              suppressHydrationWarning
                              {...register("employmentStatus")} 
                            />
                            {status.replace("-", " ")}
                          </label>
                        ))}
                      </div>
                      {errors.employmentStatus && <p className="text-sm text-red-500 flex items-center gap-1"><AlertCircle className="h-3 w-3"/>{errors.employmentStatus.message}</p>}
                    </div>

                    <div className="space-y-2 pt-4">
                      <label className="text-sm font-medium text-zinc-900">Monthly Income (Net)</label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">$</span>
                        <Input type="number" placeholder="4500" className={cn("pl-8", errors.monthlyIncome ? "border-red-500 focus-visible:ring-red-500" : "")} {...register("monthlyIncome")} />
                      </div>
                      {errors.monthlyIncome && <p className="text-sm text-red-500 flex items-center gap-1"><AlertCircle className="h-3 w-3"/>{errors.monthlyIncome.message}</p>}
                    </div>
                  </div>
                )}

                {/* STEP 3: 3-Key Ignition */}
                {currentStep === 2 && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <h2 className="text-2xl font-bold tracking-tight text-zinc-900">3-Key Ignition</h2>
                      <p className="text-zinc-500">Social gravity. We need 3 references to start the engine.</p>
                    </div>

                    <div className="space-y-6">
                      {[1, 2, 3].map((num) => (
                        <div key={num} className="space-y-4 rounded-2xl bg-zinc-50 p-5 border border-zinc-100">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Key {num}</h3>
                          <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                              <Input placeholder="Full Name" {...register(`ref${num}Name` as any)} className={errors[`ref${num}Name` as keyof FormData] ? "border-red-500 focus-visible:ring-red-500" : "bg-white"} />
                              {errors[`ref${num}Name` as keyof FormData] && <p className="text-sm text-red-500 flex items-center gap-1"><AlertCircle className="h-3 w-3"/>Required</p>}
                            </div>
                            <div className="space-y-2">
                              <Input type="tel" placeholder="Phone Number" {...register(`ref${num}Phone` as any)} className={errors[`ref${num}Phone` as keyof FormData] ? "border-red-500 focus-visible:ring-red-500" : "bg-white"} />
                              {errors[`ref${num}Phone` as keyof FormData] && <p className="text-sm text-red-500 flex items-center gap-1"><AlertCircle className="h-3 w-3"/>Required</p>}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* STEP 4: License */}
                {currentStep === 3 && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <h2 className="text-2xl font-bold tracking-tight text-zinc-900">Driver&apos;s License</h2>
                      <p className="text-zinc-500">Upload a clear photo of your valid driver&apos;s license.</p>
                    </div>
                    
                    <div className="space-y-4">
                      {watch("licenseImage") ? (
                        <div className="relative rounded-2xl border-2 border-zinc-200 overflow-hidden bg-zinc-50">
                          <img src={watch("licenseImage")} alt="License Preview" className="w-full h-auto max-h-[300px] object-contain" />
                          <button 
                            type="button" 
                            onClick={() => setValue("licenseImage", "", { shouldValidate: true })}
                            className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-sm hover:bg-zinc-100"
                            suppressHydrationWarning
                          >
                            <X className="h-4 w-4 text-zinc-600" />
                          </button>
                        </div>
                      ) : (
                        <label className={cn("flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-2xl cursor-pointer hover:bg-zinc-50 transition-colors", errors.licenseImage ? "border-red-500 bg-red-50" : "border-zinc-300 bg-white")}>
                          <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <UploadCloud className="w-10 h-10 mb-3 text-zinc-400" />
                            <p className="mb-2 text-sm text-zinc-500"><span className="font-semibold text-zinc-900">Click to upload</span> or drag and drop</p>
                            <p className="text-xs text-zinc-500">PNG, JPG or WEBP (MAX. 5MB)</p>
                          </div>
                          <input type="file" className="hidden" accept="image/png, image/jpeg, image/webp" onChange={handleImageUpload} suppressHydrationWarning />
                        </label>
                      )}
                      {errors.licenseImage && <p className="text-sm text-red-500 flex items-center gap-1"><AlertCircle className="h-3 w-3"/>{errors.licenseImage.message}</p>}
                    </div>
                  </div>
                )}

                {/* STEP 5: Review */}
                {currentStep === 4 && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <h2 className="text-2xl font-bold tracking-tight text-zinc-900">Final Check</h2>
                      <p className="text-zinc-500">Review the flight plan before takeoff.</p>
                    </div>

                    <div className="space-y-6 rounded-2xl bg-zinc-50 p-6 border border-zinc-100">
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">The Driver</h3>
                        <p className="text-zinc-900 font-medium">{watch("firstName")} {watch("lastName")}</p>
                        <p className="text-zinc-600">{watch("email")} • {watch("phone")}</p>
                      </div>
                      
                      <div className="h-px w-full bg-zinc-200" />
                      
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">The Fuel</h3>
                        <p className="text-zinc-900 font-medium capitalize">{watch("employmentStatus")?.replace("-", " ")}</p>
                        <p className="text-zinc-600">${watch("monthlyIncome")} / month</p>
                      </div>

                      <div className="h-px w-full bg-zinc-200" />
                      
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">Ignition Keys</h3>
                        <ul className="space-y-2">
                          <li className="text-zinc-600"><span className="text-zinc-900 font-medium">{watch("ref1Name")}</span> • {watch("ref1Phone")}</li>
                          <li className="text-zinc-600"><span className="text-zinc-900 font-medium">{watch("ref2Name")}</span> • {watch("ref2Phone")}</li>
                          <li className="text-zinc-600"><span className="text-zinc-900 font-medium">{watch("ref3Name")}</span> • {watch("ref3Phone")}</li>
                        </ul>
                      </div>

                      <div className="h-px w-full bg-zinc-200" />
                      
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">Credentials</h3>
                        <div className="flex items-center gap-3">
                          <FileImage className="h-5 w-5 text-zinc-400" />
                          <span className="text-zinc-900 font-medium">Driver&apos;s License Uploaded</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Navigation */}
          <div className="mt-8 flex items-center justify-between pt-6 border-t border-zinc-100">
            <Button
              type="button"
              variant="ghost"
              onClick={prev}
              disabled={currentStep === 0}
              className={cn(currentStep === 0 ? "invisible" : "")}
            >
              <ChevronLeft className="mr-2 h-4 w-4" />
              Back
            </Button>

            {currentStep < steps.length - 1 ? (
              <Button type="button" size="lg" onClick={next}>
                Continue
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button type="submit" size="lg" disabled={isSubmitting}>
                {isSubmitting ? "Starting Engine..." : "Start The Engine"}
                {!isSubmitting && <ChevronRight className="ml-2 h-4 w-4" />}
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
