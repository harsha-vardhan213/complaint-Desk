const StarRating = ({ value, onChange, readOnly = false }) => {
  return (
    <div>
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          onClick={() => !readOnly && onChange(star)}
          style={{
            cursor: readOnly ? "default" : "pointer",
            fontSize: "1.8rem",
            color: star <= value ? "#f5b301" : "#ccc",
          }}
        >
          ★
        </span>
      ))}
    </div>
  );
};

export default StarRating;
