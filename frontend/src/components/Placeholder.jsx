
const Placeholder = ({ title }) => (
    <div className="flex items-center justify-center h-full min-h-[50vh] bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
        <div className="text-center">
            <h3 className="text-lg font-medium text-gray-900">{title}</h3>
            <p className="text-sm text-gray-500">Coming Soon</p>
        </div>
    </div>
);

export default Placeholder;
