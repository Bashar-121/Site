import { Link ,useNavigate } from "react-router-dom";
import React, { useEffect } from "react";
import "./addvideos.css";


export function Addvideos() {
  // useEffect(() => {
  //   console.log("addVideos component mounted");
  // }, []);

  return (
    <div className="videos" >
      
      {/* visible debug badge to confirm component is rendered */}
      <div style={{ position: "fixed", bottom: 96, right: 24, zIndex: 2147483647, background: "#fff", padding: 6, borderRadius: 4, boxShadow: "0 2px 6px rgba(0,0,0,.15)" }}>
        addVideos mounted
      </div>

      <Link to="/addvideospopup">
        <button
          className="pbutton"
          style={{
            position: "fixed",
            bottom: 24,
            right: 24,
            width: 56,
            height: 56,
            borderRadius: 28,
            fontSize: 28,
            lineHeight: "56px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 2147483647,
            boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
            background: "#0a74ff",
            color: "#fff",
            border: "none",
            cursor: "pointer"
          }}
          aria-label="Add video"
          title="Add video"
        >
          +
        </button>
      </Link>
    </div>
  );
}



