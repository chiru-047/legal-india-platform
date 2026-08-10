import React from 'react';
import classNames from 'classnames';

const Avatar = ({ src, alt = 'Avatar', fallback, size = 'md', className = '' }) => {
  return (
    <div className={classNames('avatar', `avatar-${size}`, className)}>
      {src ? (
        <img src={src} alt={alt} className="avatar-img" />
      ) : (
        <span className="avatar-fallback">{fallback || alt.charAt(0).toUpperCase()}</span>
      )}
    </div>
  );
};

export default Avatar;
