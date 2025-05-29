import { useState } from "react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import { FaPlus } from "react-icons/fa";

import { useDeleteMeetupPlanMutation, useGetMeetupPlansQuery } from "../api/journalApi"
import MeetupPlanCard from "../components/meetupPlanner/MeetupPlanCard";
import MeetupPlanFormModal from "../components/meetupPlanner/MeetupPlanFormModal"

function MeetupPlansPage() {
  const [selectedPlanForEdit, setSelectedPlanForEdit] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const { user } = useSelector((state) => state.auth);

  const {
    data: meetupPlans,
    isLoading: isLoadingPlans,
    isError: isPlansError,
    error: plansError,
  } = useGetMeetupPlansQuery(user?.id, { skip: !user?.id });

  const [deleteMeetupPlan, { isLoading: isDeletingPlan }] = useDeleteMeetupPlanMutation();

  const handleOpenCreateModal = () => {
    setSelectedPlanForEdit(null);
    setIsModalOpen(true);
  };

  const handleEditPlan = (plan) => {
    setSelectedPlanForEdit(plan);
    setIsModalOpen(true);
  };

  const handleDeletePlan = async (planId) => {

      toast.loading("Deleting plan...", { id: "deletePlan" });
      try {
        await deleteMeetupPlan(planId).unwrap();
        toast.success("Plan deleted!", { id: "deletePlan" });
      } catch (error) {
        console.error("Failed to delete plan:", error);
        toast.error(`Failed to delete plan: ${error.message || "Unknown error"}`);
      }

  };

  if (!user?.id) {
    return (
      <div className="text-center p-8 text-text-muted">
        Please log in to view your dream plans.
      </div>
    );
  }

  if (isLoadingPlans) {
    return <div className="text-center p-8">Loading dream plans...</div>;
  }

  if (isPlansError) {
    return (
      <div className="text-center text-red-500 p-8">
        Error loading plans: {plansError?.message || "Unknown error"}
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold text-text-primary">Our Dream Plans</h1>
        <button
          onClick={handleOpenCreateModal}
          className="px-6 py-3 text-xl hover:scale-105 duration-150 active:scale-95 hover:shadow-md border border-border-pink rounded-full flex items-center gap-3 text-lg font-bold cursor-pointer hover:bg-accent-pink-hover bg-accent-pink-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FaPlus /> New Plan
        </button>
      </div>

      {meetupPlans.length === 0 ? (
        <div className="text-center text-text-muted text-xl mt-16">
          No dream plans yet. Click "New Plan" to create one!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {meetupPlans.map((plan) => (
            <MeetupPlanCard
              key={plan.id}
              plan={plan}
              onEdit={handleEditPlan}
              onDelete={handleDeletePlan}
              isDeleting={isDeletingPlan}
            />
          ))}
        </div>
      )}

      <MeetupPlanFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialPlanData={selectedPlanForEdit}
      />
    </div>
  );
}

export default MeetupPlansPage;
