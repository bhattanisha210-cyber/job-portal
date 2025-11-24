import React, { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import { assets } from "../assets/assets";
import Loading from "../components/Loading";
import Navbar from "../components/Navbar";
import kconvert from "k-convert";
import moment from "moment";
import JobCard from "../components/JobCard";
import { toast } from "react-toastify";
import axios from "axios";
import { useAuth } from "@clerk/clerk-react";

const ApplyJob = () => {
  const { id } = useParams();
  const { getToken } = useAuth();
  const navigate = useNavigate();
  const [JobData, setJobData] = useState(null);
  const [isAlreadyApplied, setIsAlreadyApplied] = useState(false);
  const {
    jobs,
    backendUrl,
    userData,
    userApplications,
    fetchUserApplications,
  } = useContext(AppContext);

  const fetchJob = async () => {
    try {
      const { data } = await axios.get(backendUrl + `/api/jobs/${id}`);
      if (data.success) {
        setJobData(data.job);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const applyHandler = async () => {
    try {
      if (!userData) {
        return toast.error("login to apply jobs");
      }
      if (!userData.resume) {
        navigate("/applications");
        return toast.error("upload resume to apply");
      }
      const token = await getToken();
      const { data } = await axios.post(
        backendUrl + "/api/user/apply",
        {
          jobId: JobData._id,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        toast.success(data.message);
        fetchUserApplications();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  // checked already applied function
  const checkeAlreadApplied = () => {
    const hasApplied = userApplications.some(
      (item) => item.jobId._id === JobData._id
    );
    setIsAlreadyApplied(hasApplied);
  };

  useEffect(() => {
    fetchJob();
  }, [id]);

  useEffect(() => {
    if (userApplications.length > 0 && JobData) {
      checkeAlreadApplied();
    }
  }, [JobData, userApplications, id]);
  return JobData ? (
    <div>
      <Navbar />
      <div className="min-h-screen flex flex-col py-10 container px-4 2xl:px-20">
        <div className="bg-white text-black rounded-lg w-full shadow-md p-6 md:p-10">
          {/* Header Section */}
          <div className="flex justify-center md:justify-between flex-wrap gap-8 px-6 md:px-10 py-8 md:py-14 mb-6 bg-sky-50 border border-sky-400 rounded-xl">
            {/* Left Section */}
            <div className="flex flex-col md:flex-row items-center">
              <img
                className="h-24 w-24 bg-white rounded-lg p-4 mr-4 max-md:mb-4 border shadow"
                src={JobData.companyId.image}
                alt={JobData.companyId.name}
              />
              <div className="text-center md:text-left text-neutral-700">
                <h1 className="text-2xl sm:text-4xl font-semibold">
                  {JobData.title}
                </h1>
                <div className="flex flex-row flex-wrap max-md:justify-center gap-y-2 gap-6 items-center text-gray-600 mt-2">
                  <span className="flex items-center gap-2">
                    <img
                      src={assets.suitcase_icon}
                      alt=""
                      className="h-4 w-4"
                    />
                    {JobData.companyId.name}
                  </span>
                  <span className="flex items-center gap-2">
                    <img
                      src={assets.location_icon}
                      alt=""
                      className="h-4 w-4"
                    />
                    {JobData.location}
                  </span>
                  <span className="flex items-center gap-2">
                    <img src={assets.person_icon} alt="" className="h-4 w-4" />
                    {JobData.level}
                  </span>
                  <span className="flex items-center gap-2">
                    <img src={assets.money_icon} alt="" className="h-4 w-4" />
                    CTC: {kconvert.convertTo(JobData.salary)}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Section */}
            <div className="flex flex-col justify-center text-end text-sm max-md:mx-auto max-md:text-center">
              <button
                onClick={applyHandler}
                className="bg-blue-600 hover:bg-blue-700 transition p-2.5 px-10 text-white font-medium rounded-lg shadow"
              >
                {isAlreadyApplied ? "Already Applied" : "Apply Now"}
              </button>
              <p className="mt-2 text-gray-600 text-xs md:text-sm">
                Posted {moment(JobData.date).fromNow()}
              </p>
            </div>
          </div>

          {/* Job Description */}
          <div className="px-4 md:px-8 py-6">
            <h2 className="text-xl md:text-2xl font-semibold text-gray-800 mb-4">
              Job Description
            </h2>
            <div
              className="prose max-w-none text-gray-700 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: JobData.description }}
            />
            <div className="mt-6 flex justify-center md:justify-start">
              <button
                onClick={applyHandler}
                className="bg-blue-600 hover:bg-blue-700 transition p-3 px-10 text-white font-medium rounded-lg shadow"
              >
                {isAlreadyApplied ? "Already Applied" : "Apply Now"}
              </button>
            </div>
            <div>
              {/* Right section more job */}
              <div className="w-full lg:w-1/2 mt-8 lg:mt-0 lg:ml-8 space-y-5">
                <h2>More jobs from {JobData.companyId.name}</h2>
                {jobs
                  .filter(
                    (job) =>
                      job._id !== JobData._id &&
                      job.companyId._id === JobData.companyId._id
                  )
                  .filter((job) => {
                    // set of appplied job ID
                    const appliedJobsIds = new Set(
                      userApplications.map(
                        (app) => app.JobId && app.jobId && app.jobId._id
                      )
                    );

                    // return true if user has not applied for fjob
                    return !appliedJobsIds.has(job._id);
                  })
                  .slice(0, 4)
                  .map((job, index) => (
                    <JobCard key={index} job={job} />
                  ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  ) : (
    <Loading />
  );
};

export default ApplyJob;
